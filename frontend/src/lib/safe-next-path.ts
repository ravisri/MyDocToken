const HOME = "/"

/**
 * Returns where to go after sign-in. Anyone can edit ?next= in a link,
 * so a path that leads to another website becomes the home page.
 */
export function getSafeNextPath(next: string | null): string {
  if (!next?.startsWith("/")) return HOME

  const siteOrigin = window.location.origin
  if (!URL.canParse(next, siteOrigin)) return HOME

  const url = new URL(next, siteOrigin)
  // Browsers read a path starting with "//" as another website's address.
  const staysOnSite =
    url.origin === siteOrigin && !url.pathname.startsWith("//")

  return staysOnSite ? url.pathname + url.search + url.hash : HOME
}
