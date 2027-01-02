import type { Coordinates } from "@/stores/location-store"

export type PositionProblem = "refused" | "notFound"

type PositionResult =
  | { ok: true; coordinates: Coordinates }
  | { ok: false; problem: PositionProblem }

/** Three decimals is about 100 metres: close enough for distances, not an exact address. */
function roundForPrivacy(degrees: number) {
  return Math.round(degrees * 1000) / 1000
}

/** Five decimals is about a metre. */
function roundExact(degrees: number) {
  return Math.round(degrees * 100_000) / 100_000
}

/**
 * Asks the browser where the user is. Free, and the browser asks for permission first.
 * isExact is for the place of a clinic, which patients travel to. Leave it out for patients.
 */
export function getPosition({ isExact = false } = {}): Promise<PositionResult> {
  const round = isExact ? roundExact : roundForPrivacy
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          ok: true,
          coordinates: {
            lat: round(coords.latitude),
            lng: round(coords.longitude),
          },
        }),
      (error) =>
        resolve({
          ok: false,
          problem:
            error.code === error.PERMISSION_DENIED ? "refused" : "notFound",
        }),
      // A position found in the last 5 minutes is fine, and quicker.
      isExact
        ? { timeout: 20_000, maximumAge: 0, enableHighAccuracy: true }
        : { timeout: 10_000, maximumAge: 300_000 }
    )
  })
}
