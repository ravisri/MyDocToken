import sharp from "sharp"
import { AppError } from "../../lib/app-error.js"

/** More than any phone screen. Stops small files that unpack into huge pictures. */
const MAX_PIXELS = 40_000_000
const JPEG_QUALITY = 90

/**
 * Makes a picture smaller without changing its size in pixels. PNG stays exactly the same
 * picture. Hidden data, such as where a photo was taken, is left out.
 */
export async function toWebp(file: Buffer): Promise<Buffer> {
  try {
    const image = sharp(file, { limitInputPixels: MAX_PIXELS })
    const { format } = await image.metadata()
    if (format !== "png" && format !== "jpeg" && format !== "webp") {
      throw new Error("Not a PNG, JPEG or WebP picture")
    }
    return await image
      // Photos can be stored on their side, with a note to turn them. That note is left out too.
      .autoOrient()
      // JPEG already lost some detail, so lossless would only make it larger.
      .webp(format === "png" ? { lossless: true } : { quality: JPEG_QUALITY })
      .toBuffer()
  } catch {
    throw new AppError(422, "IMAGE_NOT_VALID", "The file is not a picture we can read")
  }
}
