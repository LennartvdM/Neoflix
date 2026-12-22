/** '2024–2026', or this year alone when it began this year or `since` isn't a year that has been. */
export function yearsSince(since, now = new Date().getFullYear()) {
  return Number.isInteger(since) && since > 1900 && since < now ? `${since}–${now}` : String(now);
}
