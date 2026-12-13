export type ScoreBand = "low" | "mid" | "high";

export function scoreBandForVisibility(score: number): ScoreBand {
  if (score < 40) return "low";
  if (score < 70) return "mid";
  return "high";
}

export function scoreBandImagePath(band: ScoreBand): string {
  return `/brand/score-${band}.svg`;
}