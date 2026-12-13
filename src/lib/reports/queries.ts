import "server-only";

import { hashReportAccessToken } from "./access-token";
import type { ReportCoverage, ReportStatus } from "./status";
import { createAdminClient } from "@/src/lib/supabase/admin";
import { getReportAccessToken } from "./store-token";

export type ReportViewModel = {
  id: string;
  status: ReportStatus;
  businessName: string;
  customerEmail: string;
  stripeCheckoutSessionId: string | null;
  statusEmailError: string | null;
  coverage: ReportCoverage | null;
};

export async function getReportByAccessToken(
  token: string,
): Promise<ReportViewModel | null> {
  if (!token || token.length < 16) {
    return null;
  }

  const admin = createAdminClient();
  const hash = hashReportAccessToken(token);

  const { data, error } = await admin
    .from("reports")
    .select(
      `
      id,
      status,
      customer_email,
      stripe_checkout_session_id,
      status_email_error,
      coverage,
      businesses ( name )
    `,
    )
    .eq("access_token_hash", hash)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const businessRow = data.businesses as
    | { name: string }
    | { name: string }[]
    | null;
  const businessName = Array.isArray(businessRow)
    ? (businessRow[0]?.name ?? "Your business")
    : (businessRow?.name ?? "Your business");

  return {
    id: data.id,
    status: data.status as ReportStatus,
    businessName,
    customerEmail: data.customer_email,
    stripeCheckoutSessionId: data.stripe_checkout_session_id,
    statusEmailError: data.status_email_error,
    coverage: (data.coverage as ReportCoverage | null) ?? null,
  };
}

export async function getReportByCheckoutSessionId(
  sessionId: string,
): Promise<(ReportViewModel & { statusToken: string | null }) | null> {
  if (!sessionId || !sessionId.startsWith("cs_")) {
    return null;
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("reports")
    .select(
      `
      id,
      status,
      customer_email,
      stripe_checkout_session_id,
      status_email_error,
      coverage,
      businesses ( name )
    `,
    )
    .eq("stripe_checkout_session_id", sessionId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const businessRow = data.businesses as
    | { name: string }
    | { name: string }[]
    | null;
  const businessName = Array.isArray(businessRow)
    ? (businessRow[0]?.name ?? "Your business")
    : (businessRow?.name ?? "Your business");

  const statusToken = await getReportAccessToken(data.id);

  return {
    id: data.id,
    status: data.status as ReportStatus,
    businessName,
    customerEmail: data.customer_email,
    stripeCheckoutSessionId: data.stripe_checkout_session_id,
    statusEmailError: data.status_email_error,
    coverage: (data.coverage as ReportCoverage | null) ?? null,
    statusToken,
  };
}