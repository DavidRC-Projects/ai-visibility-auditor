/** Detect whether a customer business name appears as a whole phrase in query text. */
export function queryContainsBusinessName(
  queryText: string,
  businessName: string,
): boolean {
  const name = businessName.trim().toLowerCase();
  if (name.length < 4) {
    return false;
  }

  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`\\b${escaped}\\b`, "i");
  return pattern.test(queryText);
}