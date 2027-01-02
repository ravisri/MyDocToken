import { createHash } from "node:crypto"
import { eq } from "drizzle-orm"
import { env } from "../../config/env.js"
import { db } from "../../db/client.js"
import { paymentScreenshots, type paymentProofs } from "../../db/schema.js"

/** Where pictures of payments are kept. R3 adds reading them. */
type ScreenshotStore = {
  name: (typeof paymentProofs.$inferSelect)["screenshotStore"]
  save: (key: string, image: Buffer) => Promise<void>
  remove: (key: string) => Promise<void>
}

const databaseStore: ScreenshotStore = {
  name: "DATABASE",
  async save(key, data) {
    await db.insert(paymentScreenshots).values({ key, data })
  },
  async remove(key) {
    await db.delete(paymentScreenshots).where(eq(paymentScreenshots.key, key))
  },
}

const TIMEOUT_MS = 20_000
/** The service shows such a picture only through a link that our server has signed. */
const PRIVATE_TYPE = "authenticated"

type ServiceSettings = { uploadUrl: string; key: string; secret: string }

/** An image service with signed uploads. It gets the finished WebP and does not change it. */
function createExternalStore({ uploadUrl, key: apiKey, secret }: ServiceSettings): ScreenshotStore {
  async function send(url: string, values: Record<string, string>, image?: Buffer) {
    const signed = { ...values, timestamp: Math.floor(Date.now() / 1000).toString() }
    const form = new FormData()
    for (const [name, value] of Object.entries(signed)) form.set(name, value)
    form.set("api_key", apiKey)
    form.set("signature", sign(signed, secret))
    if (image) form.set("file", new Blob([new Uint8Array(image)], { type: "image/webp" }))

    const response = await fetch(url, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    // Only the status: the answer could repeat private values, and this goes to the log.
    if (!response.ok) throw new Error(`The image service answered ${response.status}`)
    return (await response.json()) as { type?: string }
  }

  async function destroy(key: string, type: string) {
    const url = uploadUrl.replace(/\/upload$/, "/destroy")
    await send(url, { public_id: key, type, invalidate: "true" })
  }

  return {
    name: "EXTERNAL",
    async save(key, image) {
      const { type } = await send(uploadUrl, { public_id: key, type: PRIVATE_TYPE }, image)
      if (type === PRIVATE_TYPE) return
      // Anyone with the link could see it, so delete it from where it was saved.
      await destroy(key, type ?? "upload")
      throw new Error("The image service did not keep the picture private")
    },
    remove: (key) => destroy(key, PRIVATE_TYPE),
  }
}

/** All values in the order of their names, then the secret. The service calculates the same. */
function sign(values: Record<string, string>, secret: string): string {
  const text = Object.entries(values)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([name, value]) => `${name}=${value}`)
    .join("&")
  return createHash("sha256").update(text + secret).digest("hex")
}

function chooseStore(): ScreenshotStore {
  const { IMAGE_STORE_UPLOAD_URL, IMAGE_STORE_KEY, IMAGE_STORE_SECRET } = env
  if (!IMAGE_STORE_UPLOAD_URL || !IMAGE_STORE_KEY || !IMAGE_STORE_SECRET) return databaseStore
  return createExternalStore({
    uploadUrl: IMAGE_STORE_UPLOAD_URL,
    key: IMAGE_STORE_KEY,
    secret: IMAGE_STORE_SECRET,
  })
}

/** Where new pictures go. */
export const screenshotStore = chooseStore()
