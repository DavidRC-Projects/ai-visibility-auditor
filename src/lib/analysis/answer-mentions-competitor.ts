/** Whole-phrase competitor name match in provider answer text. */
export function answerMentionsCompetitor(
  answerText: string,
  competitorName: string,
): boolean {
  const name = competitorName.trim();
  if (name.length < 3) {
    return false;
  }

  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`\\b${escaped}\\b`, "i");
  return pattern.test(answerText);
}

export function competitorsMentionedInAnswer(
  answerText: string,
  competitorNames: string[],
): string[] {
  const found: string[] = [];
  for (const name of competitorNames) {
    if (answerMentionsCompetitor(answerText, name)) {
      found.push(name);
    }
  }
  return found;
}