import { UNDO_SECONDS } from "../../../shared/undo.js"

/** A little longer than the button is shown, for a slow connection. */
const UNDO_MS = (UNDO_SECONDS + 5) * 1000

/** Something that staff did at this moment can still be taken back. */
export function canStillUndo(doneAt: Date): boolean {
  return Date.now() - doneAt.getTime() < UNDO_MS
}
