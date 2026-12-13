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
  expiresAt: string;
};

export type ReportAccessRow = ReportViewModel & {
  userId: string | null;
  businessId: string;
};

export async function getReportByAccessToken(
  token: string,
): Promise<ReportAccessRow | null> {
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
      business_id,
      user_id,
      status,
      customer_email,
      stripe_checkout_session_id,
      status_email_error,
      coverage,
      expires_at,
      created_at,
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

  const expiresAt =
    data.expires_at ??
    new Date(
      new Date(data.created_at).getTime() + 30 * 24 * 60 * 60 * 1000,
    ).toISOString();

  return {
    id: data.id,
    businessId: data.business_id,
    userId: data.user_id,
    status: data.status as ReportStatus,
    businessName,
    customerEmail: data.customer_email,
    stripeCheckoutSessionId: data.stripe_checkout_session_id,
    statusEmailError: data.status_email_error,
    coverage: (data.coverage as ReportCoverage | null) ?? null,
    expiresAt,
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
      expires_at,
      created_at,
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
  const expiresAt =
    data.expires_at ??
    new Date(
      new Date(data.created_at).getTime() + 30 * 24 * 60 * 60 * 1000,
    ).toISOString();

  return {
    id: data.id,
    status: data.status as ReportStatus,
    businessName,
    customerEmail: data.customer_email,
    stripeCheckoutSessionId: data.stripe_checkout_session_id,
    statusEmailError: data.status_email_error,
    coverage: (data.coverage as ReportCoverage | null) ?? null,
    expiresAt,
    statusToken,
  };
}