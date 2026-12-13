import { runReportPipeline } from "@/src/lib/pipeline/run-report";
import { inngest } from "./client";

export const processReportFunction = inngest.createFunction(
  {
    id: "process-report",
    retries: 2,
    triggers: [{ event: "report/queued" }],
  },
  async ({ event }) => {
    const reportId = event.data.reportId as string;
    if (!reportId) {
      throw new Error("Missing reportId on report/queued event");
    }
    await runReportPipeline(reportId);
    return { ok: true, reportId };
  },
);

export const inngestFunctions = [processReportFunction];