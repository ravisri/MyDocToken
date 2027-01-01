import type { Booking } from "@shared/bookings"

import { formatDate } from "@/lib/format-session"
import { getTokenDetails } from "@/lib/token-details"
import { tokenText } from "@/pages/token-text"
import type { Language } from "@/stores/language-store"

const WIDTH = 360
/** Three picture dots for each unit, so the text stays sharp. */
const SCALE = 3
const MARGIN = 16
const PADDING = 20
const LEFT = MARGIN + PADDING
const TEXT_WIDTH = WIDTH - 2 * LEFT

/** Saves a picture of the token on the device. */
export async function saveTokenImage(
  booking: Booking,
  language: Language
): Promise<void> {
  const blob = await drawTokenImage(booking, language)
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `${booking.ref}-token-${booking.token}.png`
  link.click()
  // Some browsers read the file a moment after the click.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

async function drawTokenImage(
  booking: Booking,
  language: Language
): Promise<Blob> {
  const canvas = document.createElement("canvas")
  const context = canvas.getContext("2d")
  if (!context) throw new Error("This browser cannot draw pictures")

  await loadFonts()
  const colors = readLightColors()
  // The first round only finds the height: setting it clears the canvas.
  const height = drawTicket(context, booking, language, colors, 0)
  canvas.width = WIDTH * SCALE
  canvas.height = Math.ceil(height * SCALE)
  context.scale(SCALE, SCALE)
  drawTicket(context, booking, language, colors, height)

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error("The picture was not made"))
    }, "image/png")
  })
}

/** A canvas does not wait for fonts. If they cannot load, the phone's own font is used. */
async function loadFonts(): Promise<void> {
  await document.fonts.load(getFont(16, 600), "Aa₹ తె").catch(() => undefined)
}

/** The picture is always light, so it is easy to read at the desk. */
function readLightColors() {
  const probe = document.createElement("div")
  probe.dataset.theme = "light"
  document.body.append(probe)
  const style = getComputedStyle(probe)
  const read = (name: string) => style.getPropertyValue(name).trim()
  const colors = {
    background: read("--background"),
    card: read("--card"),
    border: read("--border"),
    text: read("--foreground"),
    quiet: read("--muted-foreground"),
    turn: read("--turn"),
    turnText: read("--turn-foreground"),
  }
  probe.remove()
  return colors
}

type Colors = ReturnType<typeof readLightColors>

/** Draws from top to bottom and returns the height it needed. */
function drawTicket(
  context: CanvasRenderingContext2D,
  booking: Booking,
  language: Language,
  colors: Colors,
  height: number
): number {
  const text = tokenText[language]
  const { label, place, turn, rows } = getTokenDetails(booking, language)
  const cardWidth = WIDTH - 2 * MARGIN
  const centre = WIDTH / 2

  context.fillStyle = colors.background
  context.fillRect(0, 0, WIDTH, height)
  const cardTop =
    drawText(context, "MyDocToken", {
      x: MARGIN,
      y: 16,
      size: 20,
      weight: 650,
      color: colors.text,
    }) + 12

  const cardHeight = Math.max(0, height - cardTop - MARGIN)
  context.save()
  context.beginPath()
  context.roundRect(MARGIN, cardTop, cardWidth, cardHeight, 20)
  context.fillStyle = colors.card
  context.fill()
  context.clip()

  // The yellow part is as tall as its text, so find that first.
  const labelStyle = {
    x: centre,
    y: cardTop + 16,
    size: 16,
    weight: 600,
    color: colors.turnText,
    align: "center" as const,
  }
  const labelLines = wrapText(context, label, getFont(16, 600), TEXT_WIDTH)
  const tearLine = cardTop + 16 + labelLines.length * 24 + 92 + 20
  context.fillStyle = colors.turn
  context.fillRect(MARGIN, cardTop, cardWidth, tearLine - cardTop)
  const tokenTop = drawText(context, label, labelStyle)
  drawText(context, String(booking.token), {
    ...labelStyle,
    y: tokenTop,
    size: 96,
    weight: 800,
    lineHeight: 92,
  })

  context.strokeStyle = colors.turnText
  context.lineWidth = 2
  context.setLineDash([6, 5])
  context.beginPath()
  context.moveTo(MARGIN, tearLine)
  context.lineTo(WIDTH - MARGIN, tearLine)
  context.stroke()
  context.setLineDash([])
  context.fillStyle = colors.background
  for (const x of [MARGIN, WIDTH - MARGIN]) {
    context.beginPath()
    context.arc(x, tearLine, 10, 0, 2 * Math.PI)
    context.fill()
  }
  context.restore()

  let y = drawText(context, booking.doctor.name, {
    x: LEFT,
    y: tearLine + 20,
    size: 20,
    weight: 650,
    color: colors.text,
  })
  y = drawText(context, place, {
    x: LEFT,
    y,
    size: 14,
    weight: 500,
    color: colors.quiet,
  })
  y += 12

  const allRows = [
    // Not "Today": the picture may be opened on another day.
    { label: text.date, value: formatDate(booking.session.date, language) },
    { label: text.yourTurn, value: turn },
    ...rows,
  ]
  for (const row of allRows) {
    const labelBottom = drawText(context, row.label, {
      x: LEFT,
      y,
      size: 16,
      weight: 420,
      color: colors.quiet,
      width: 110,
    })
    const valueBottom = drawText(context, row.value, {
      x: WIDTH - LEFT,
      y,
      size: 16,
      weight: 600,
      color: colors.text,
      align: "right",
      width: TEXT_WIDTH - 122,
    })
    y = Math.max(labelBottom, valueBottom) + 8
  }
  return y + PADDING - 8 + MARGIN
}

type TextStyle = {
  x: number
  y: number
  size: number
  weight: number
  color: string
  align?: CanvasTextAlign
  /** The text goes to a new line after this width. */
  width?: number
  lineHeight?: number
}

/** Draws text on as many lines as it needs and returns where the next part can start. */
function drawText(
  context: CanvasRenderingContext2D,
  value: string,
  {
    x,
    y,
    size,
    weight,
    color,
    align = "left",
    width = TEXT_WIDTH,
    lineHeight = size * 1.5,
  }: TextStyle
): number {
  const lines = wrapText(context, value, getFont(size, weight), width)
  context.fillStyle = color
  context.textAlign = align
  context.textBaseline = "middle"
  lines.forEach((line, index) => {
    context.fillText(line, x, y + (index + 0.5) * lineHeight)
  })
  return y + lines.length * lineHeight
}

/** Breaks between words, and inside a word only when it is wider than a whole line. */
function wrapText(
  context: CanvasRenderingContext2D,
  value: string,
  font: string,
  width: number
): string[] {
  context.font = font
  const fits = (line: string) => context.measureText(line).width <= width
  const lines: string[] = []
  let line = ""

  for (const word of value.split(" ")) {
    const longer = line ? `${line} ${word}` : word
    if (fits(longer)) {
      line = longer
      continue
    }
    if (line) lines.push(line)
    line = ""
    // A Telugu letter can be several characters, so never split inside one.
    for (const { segment } of new Intl.Segmenter().segment(word)) {
      if (line && !fits(line + segment)) {
        lines.push(line)
        line = ""
      }
      line += segment
    }
  }
  return [...lines, line]
}

function getFont(size: number, weight: number): string {
  return `${weight} ${size}px ${getComputedStyle(document.body).fontFamily}`
}
