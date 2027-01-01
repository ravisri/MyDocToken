/** What a doctor card tells the profile page. It stays with the browser history entry. */
export type DoctorLinkState = {
  from: "home" | "doctors"
  distanceKm: number | null
}

/** Reads location.state. null when the page was opened without a card, such as from a link. */
export function readDoctorLinkState(state: unknown): DoctorLinkState | null {
  if (typeof state !== "object" || state === null) return null
  if (!("from" in state) || !("distanceKm" in state)) return null
  const { from, distanceKm } = state
  if (from !== "home" && from !== "doctors") return null
  return {
    from,
    distanceKm: typeof distanceKm === "number" ? distanceKm : null,
  }
}
