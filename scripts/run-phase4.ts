/**
 * Run provider research (Phase 4) for a report from the terminal.
 * Usage: npm run phase4 -- [reportId]
 */
import "./register-server-only.ts";
import { config } from "dotenv";

config({ path: ".env.local" });

const reportIdArg = process.argv[2];

async function main() {
  const { createAdminClient } = await import("../src/lib/supabase/admin.ts");
  const { runProviderResearchForReport } = await import(
    "../src/lib/research/run-provider-research.ts"
  );
  const { transitionReport } = await import("../src/lib/reports/enqueue.ts");
  const { persistSearchQuestionsForReport } = await import(
    "../src/lib/research/persist-questions.ts"
  );
  const { generateSearchQuestions } = await import(
    "../src/lib/research/question-set.ts"
  );

  const admin = createAdminClient();

  const { error: tableError } = await admin.from("provider_runs").select("id").limit(1);
  if (tableError?.message.includes("Could not find the table")) {
    throw new Error(
      "provider_runs table missing. Apply supabase/migrations/0002–0004 in the SQL Editor, or npm run db:migrate with SUPABASE_DB_PASSWORD (Dashboard → Connect).",
    );
  }

  let reportId = reportIdArg;

  if (!reportId) {
    const { data: latest } = await admin
      .from("reports")
      .select("id, status")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!latest) {
      reportId = await seedMinimalReport(admin);
      console.log(`Seeded demo report ${reportId}`);
    } else {
      reportId = latest.id;
      console.log(`Using latest report ${reportId} (status: ${latest.status})`);
    }
  }

  const { data: report } = await admin
    .from("reports")
    .select(
      `
      id,
      status,
      businesses ( industry, location, service_focus, name )
    `,
    )
    .eq("id", reportId)
    .single();

  if (!report) {
    throw new Error(`Report not found: ${reportId}`);
  }

  const business = Array.isArray(report.businesses)
    ? report.businesses[0]
    : report.businesses;

  if (!business) {
    throw new Error("Report has no business");
  }

  const { count: queryCount } = await admin
    .from("search_queries")
    .select("id", { count: "exact", head: true })
    .eq("report_id", reportId);

  if (!queryCount) {
    await persistSearchQuestionsForReport(reportId, {
      industry: business.industry,
      location: business.location,
      serviceFocus: business.service_focus,
      businessName: business.name,
    });
    console.log("Inserted 10 search queries.");
  }

  if (report.status === "discovering_competitors") {
    await transitionReport(reportId, "discovering_competitors", "researching");
  } else if (report.status !== "researching" && report.status !== "analysing") {
    throw new Error(
      `Report must be in researching (or discovering_competitors) status; current: ${report.status}. Run the full pipeline from the app first, or omit report id to seed a demo report.`,
    );
  }

  const summary = await runProviderResearchForReport(reportId, business.location);
  console.log("Provider research complete:", summary);

  const { data: after } = await admin
    .from("reports")
    .select("status")
    .eq("id", reportId)
    .single();

  if (after?.status === "researching") {
    await transitionReport(reportId, "researching", "analysing");
    console.log("Report status → analysing");
  }

  const { data: statusRow } = await admin
    .from("reports")
    .select("status")
    .eq("id", reportId)
    .single();

  if (statusRow?.status === "analysing") {
    const { completeReportAfterAnalysis } = await import(
      "../src/lib/analysis/complete-report.ts"
    );
    await completeReportAfterAnalysis(reportId);
    console.log("Scoring + completion finished (status → completed when migration 0005 is applied).");
  }

  const questions = generateSearchQuestions({
    industry: business.industry,
    location: business.location,
    serviceFocus: business.service_focus,
    businessName: business.name,
  });
  console.log(`Sample question: "${questions[0]?.queryText}"`);
}

async function seedMinimalReport(
  admin: ReturnType<typeof import("../src/lib/supabase/admin.ts").createAdminClient>,
): Promise<string> {
  const {
    generateReportAccessToken,
    hashReportAccessToken,
  } = await import("../src/lib/reports/access-token.ts");
  const token = generateReportAccessToken();

  const { data: business, error: bizError } = await admin
    .from("businesses")
    .insert({
      name: "Terminal Demo Plumbing Ltd",
      website_url: "https://example.com",
      website_host: "example.com",
      industry: "Plumbing",
      location: "London",
      customer_email: "demo@example.local",
    })
    .select("id")
    .single();

  if (bizError || !business) {
    throw new Error(`Failed to seed business: ${bizError?.message}`);
  }

  const { data: report, error: reportError } = await admin
    .from("reports")
    .insert({
      business_id: business.id,
      customer_email: "demo@example.local",
      status: "researching",
      access_token_hash: hashReportAccessToken(token),
    })
    .select("id")
    .single();

  if (reportError || !report) {
    throw new Error(`Failed to seed report: ${reportError?.message}`);
  }

  await admin.from("report_status_tokens").upsert({
    report_id: report.id,
    token,
  });

  console.log(`Demo status URL (local): http://localhost:3000/reports/${token}`);

  return report.id;
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});