import type { UseQueryResult } from "@tanstack/react-query"

/** Nothing to show: the request failed, or the phone is offline. */
export function isFailed(
  query: Pick<
    UseQueryResult,
    "data" | "isPlaceholderData" | "isError" | "isPaused"
  >
) {
  // Placeholder data belongs to the previous filters, so it does not count as an answer.
  const hasAnswer = query.data !== undefined && !query.isPlaceholderData
  return !hasAnswer && (query.isError || query.isPaused)
}
