/**
 * Finish scoring + status for reports stuck at analysing (e.g. after phase4).
 * Usage: npm run complete-report -- [reportId]
 */
import "./register-server-only.ts";
import { config } from "dotenv";

config({ path: ".env.local" });

const reportIdArg = process.argv[2];

async function main() {
  const { createAdminClient } = await import("../src/lib/supabase/admin.ts");
  const { completeReportAfterAnalysis } = await import(
    "../src/lib/analysis/complete-report.ts"
  );

  const admin = createAdminClient();
  let reportId = reportIdArg;

  if (!reportId) {
    const { data: latest } = await admin
      .from("reports")
      .select("id, status")
      .in("status", ["analysing", "generating_pdf"])
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!latest) {
      throw new Error("No report in analysing/generating_pdf status. Pass a report id.");
    }
    reportId = latest.id;
    console.log(`Using report ${reportId} (${latest.status})`);
  }

  await completeReportAfterAnalysis(reportId);

  const { data } = await admin
    .from("reports")
    .select("status")
    .eq("id", reportId)
    .single();

  console.log(`Report status → ${data?.status}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});