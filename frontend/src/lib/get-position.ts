import type { Coordinates } from "@/stores/location-store"

export type PositionProblem = "refused" | "notFound"

type PositionResult =
  | { ok: true; coordinates: Coordinates }
  | { ok: false; problem: PositionProblem }

/** Three decimals is about 100 metres: close enough for distances, not an exact address. */
function roundForPrivacy(degrees: number) {
  return Math.round(degrees * 1000) / 1000
}

/** Asks the browser where the patient is. Free, and the browser asks for permission first. */
export function getPosition(): Promise<PositionResult> {
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          ok: true,
          coordinates: {
            lat: roundForPrivacy(coords.latitude),
            lng: roundForPrivacy(coords.longitude),
          },
        }),
      (error) =>
        resolve({
          ok: false,
          problem:
            error.code === error.PERMISSION_DENIED ? "refused" : "notFound",
        }),
      // A position found in the last 5 minutes is fine, and quicker.
      { timeout: 10_000, maximumAge: 300_000 }
    )
  })
}
