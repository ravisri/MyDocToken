/** "13", or "E1" for the first emergency without a token, which is saved as -1. */
export function formatToken(token: number): string {
  return token < 0 ? `E${-token}` : String(token)
}
