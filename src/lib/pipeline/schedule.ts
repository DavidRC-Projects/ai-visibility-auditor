import "server-only";

import { after } from "next/server";

import { inngest } from "@/src/lib/inngest/client";
import { runReportPipeline } from "./run-report";

function useInlineProcessing(): boolean {
  const inline = process.env.PROCESS_REPORTS_INLINE?.trim().toLowerCase();
  if (inline === "true") return true;
  if (inline === "false") return false;
  return !process.env.INNGEST_EVENT_KEY?.trim();
}

export async function scheduleReportProcessing(reportId: string): Promise<void> {
  if (useInlineProcessing()) {
    after(async () => {
      try {
        await runReportPipeline(reportId);
      } catch (err) {
        console.error("Inline report pipeline error", err);
      }
    });
    return;
  }

  await inngest.send({
    name: "report/queued",
    data: { reportId },
  });
}