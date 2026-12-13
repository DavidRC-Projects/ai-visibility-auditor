/** Whole-phrase business name match in provider answer text. */
export function answerMentionsBusiness(
  answerText: string,
  businessName: string,
): boolean {
  const name = businessName.trim();
  if (name.length < 4) {
    return false;
  }

  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`\\b${escaped}\\b`, "i");
  return pattern.test(answerText);
}