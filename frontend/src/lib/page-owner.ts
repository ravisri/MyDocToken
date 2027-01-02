/**
 * Remembers who opened each page in this tab's history, and in which sign-in. A website
 * cannot delete browser history, so after a new sign-in, Back could open pages from before it.
 * This only decides what to show. The server must still check every request.
 */

type PageOwner = {
  userId: string
  /** null when the page was marked by an older version of the app. */
  visitId: string | null
}

/** Sent to the sign-in page, so that it knows whose page "next" is. */
export type SignInState = { pageOwnerId: string | undefined }

const VISIT_KEY = "visit"

/** Starts again at every sign-in and logout. Kept for this browser tab, also after a refresh. */
function getVisitId() {
  return window.sessionStorage.getItem(VISIT_KEY) ?? "first"
}

/** Pages opened until now belong to an earlier sign-in from here on. */
export function startNewVisit() {
  // Only tells sign-ins apart. It is not a login token and gives no access.
  window.sessionStorage.setItem(VISIT_KEY, String(Date.now()))
}

/** Who opened the page the browser is on. undefined for a page opened just now. */
export function getPageOwner(): PageOwner | undefined {
  const state: unknown = window.history.state
  if (typeof state !== "object" || state === null) return undefined
  if (!("pageOwner" in state)) return undefined

  const owner = state.pageOwner
  if (typeof owner === "string") return { userId: owner, visitId: null }
  if (typeof owner !== "object" || owner === null) return undefined
  if (!("userId" in owner) || !("visitId" in owner)) return undefined
  const { userId, visitId } = owner
  if (typeof userId !== "string" || typeof visitId !== "string") {
    return undefined
  }
  return { userId, visitId }
}

/** Kept with this one history entry, also after a refresh. */
export function setPageOwner(userId: string) {
  const pageOwner: PageOwner = { userId, visitId: getVisitId() }
  // React Router keeps its own values in the same object, so add to them.
  window.history.replaceState({ ...window.history.state, pageOwner }, "")
}

/** True when the page was opened before the last sign-in or logout in this tab. */
export function isFromEarlierVisit(owner: PageOwner) {
  return owner.visitId !== getVisitId()
}

/** Reads location.state on the sign-in page. */
export function readPageOwnerId(state: unknown): string | undefined {
  if (typeof state !== "object" || state === null) return undefined
  if (!("pageOwnerId" in state)) return undefined
  return typeof state.pageOwnerId === "string" ? state.pageOwnerId : undefined
}
