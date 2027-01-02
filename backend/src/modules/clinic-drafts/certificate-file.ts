import type { clinicCertificates } from "../../db/schema.js"
import { toWebp } from "../payments/screenshot-image.js"

export type CertificateFile = Pick<
  typeof clinicCertificates.$inferInsert,
  "name" | "type" | "data"
>

/** Every PDF starts with this. */
const PDF_MARK = "%PDF-"

/**
 * Decides by the content what the file is: its name and type come from the browser and can be
 * wrong. A PDF is kept as it is. Anything else must be a picture, which is made smaller.
 */
export async function toCertificateFile(name: string, file: Buffer): Promise<CertificateFile> {
  if (file.subarray(0, PDF_MARK.length).toString("latin1") === PDF_MARK) {
    return { name, type: "application/pdf", data: file }
  }
  return { name, type: "image/webp", data: await toWebp(file) }
}
