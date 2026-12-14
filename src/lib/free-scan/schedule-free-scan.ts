import "server-only";

import { after } from "next/server";

import { runFreeScanPipeline, type FreeScanRunInput } from "./run-free-scan";

export function scheduleFreeScanProcessing(input: FreeScanRunInput): void {
  after(async () => {
    try {
      await runFreeScanPipeline(input);
    } catch (err) {
      console.error("Free scan pipeline error", err);
    }
  });
}