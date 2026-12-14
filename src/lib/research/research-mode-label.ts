import "server-only";

import { shortMeasurementDisclaimer } from "./methodology";
import { getResearchExecutionMode } from "./providers/registry";

export function getResearchModeLabel(): string {
  const live = getResearchExecutionMode() === "live";
  return shortMeasurementDisclaimer(live);
}