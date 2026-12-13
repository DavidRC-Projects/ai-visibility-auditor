import "server-only";

import { getResearchExecutionMode } from "./providers/registry";

export function getResearchModeLabel(): string {
  return getResearchExecutionMode() === "stub"
    ? "Stub/simulated provider answers (no API cost)"
    : "Live search-grounded provider APIs";
}