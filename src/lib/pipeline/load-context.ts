import "server-only";

import { createAdminClient } from "@/src/lib/supabase/admin";

export type ReportResearchContext = {
  reportId: string;
  businessName: string;
  industry: string;
  location: string;
  serviceFocus: string | null;
  profile: {
    topicHeadings: string[];
  };
};

export async function loadReportResearchContext(
  reportId: string,
): Promise<ReportResearchContext> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("reports")
    .select(
      `
      id,
      businesses ( name, industry, location, service_focus ),
      report_profiles ( profile )
    `,
    )
    .eq("id", reportId)
    .single();

  if (error || !data) {
    throw new Error(`Report not found: ${error?.message ?? reportId}`);
  }

  const business = Array.isArray(data.businesses)
    ? data.businesses[0]
    : data.businesses;
  if (!business) {
    throw new Error("Report has no business");
  }

  const profileRow = Array.isArray(data.report_profiles)
    ? data.report_profiles[0]
    : data.report_profiles;

  const profileJson = profileRow?.profile as
    | { extraction?: { topicHeadings?: string[] } }
    | undefined;

  return {
    reportId,
    businessName: business.name,
    industry: business.industry,
    location: business.location,
    serviceFocus: business.service_focus,
    profile: {
      topicHeadings: profileJson?.extraction?.topicHeadings ?? [],
    },
  };
}