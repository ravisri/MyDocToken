import { createHash } from "node:crypto"
import { eq } from "drizzle-orm"
import { env } from "../../config/env.js"
import { db } from "../../db/client.js"
import { paymentScreenshots, type paymentProofs } from "../../db/schema.js"

/** Where pictures of payments are kept. */
type ScreenshotStore = {
  name: (typeof paymentProofs.$inferSelect)["screenshotStore"]
  save: (key: string, image: Buffer) => Promise<void>
  /** undefined when there is no such picture. */
  read: (key: string) => Promise<Buffer | undefined>
  remove: (key: string) => Promise<void>
}

const databaseStore: ScreenshotStore = {
  name: "DATABASE",
  async save(key, data) {
    await db.insert(paymentScreenshots).values({ key, data })
  },
  async read(key) {
    const [row] = await db
      .select({ data: paymentScreenshots.data })
      .from(paymentScreenshots)
      .where(eq(paymentScreenshots.key, key))
    return row?.data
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
  function addSignature(values: Record<string, string>): Record<string, string> {
    const signed = { ...values, timestamp: Math.floor(Date.now() / 1000).toString() }
    return { ...signed, api_key: apiKey, signature: sign(signed, secret) }
  }

  async function send(url: string, values: Record<string, string>, image?: Buffer) {
    const form = new FormData()
    for (const [name, value] of Object.entries(addSignature(values))) form.set(name, value)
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
    async read(key) {
      const url = new URL(uploadUrl.replace(/\/upload$/, "/download"))
      const values = addSignature({ public_id: key, format: "webp", type: PRIVATE_TYPE })
      url.search = new URLSearchParams(values).toString()
      const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
      if (response.status === 404) return undefined
      if (!response.ok) throw new Error(`The image service answered ${response.status}`)
      return Buffer.from(await response.arrayBuffer())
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

function findExternalStore(): ScreenshotStore | undefined {
  const { IMAGE_STORE_UPLOAD_URL, IMAGE_STORE_KEY, IMAGE_STORE_SECRET } = env
  if (!IMAGE_STORE_UPLOAD_URL || !IMAGE_STORE_KEY || !IMAGE_STORE_SECRET) return undefined
  return createExternalStore({
    uploadUrl: IMAGE_STORE_UPLOAD_URL,
    key: IMAGE_STORE_KEY,
    secret: IMAGE_STORE_SECRET,
  })
}

const externalStore = findExternalStore()

/** Where new pictures go. */
export const screenshotStore = externalStore ?? databaseStore

/** Reads a picture from where it was saved, even if new ones go somewhere else now. */
export async function readScreenshot(
  storeName: ScreenshotStore["name"],
  key: string
): Promise<Buffer | undefined> {
  const store = storeName === "DATABASE" ? databaseStore : externalStore
  if (!store) throw new Error("The IMAGE_STORE settings for this picture are missing")
  return store.read(key)
}
