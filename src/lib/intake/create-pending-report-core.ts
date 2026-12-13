import "server-only";

import {
  generateReportAccessToken,
  hashReportAccessToken,
} from "@/src/lib/reports/access-token";
import { persistReportAccessToken } from "@/src/lib/reports/store-token";
import { createAdminClient } from "@/src/lib/supabase/admin";
import { normalizeWebsiteHost } from "@/src/lib/url/normalize";
import { REPORT_CURRENCY, REPORT_PRICE_PENCE } from "@/src/lib/payments/constants";

export type CreatePendingReportInput = {
  businessName: string;
  websiteUrl: string;
  industry: string;
  location: string;
  customerEmail: string;
  serviceFocus?: string;
};

export type CreatedPendingReport = {
  reportId: string;
  accessToken: string;
};

export async function createPendingReportCore(
  input: CreatePendingReportInput,
  paymentSessionId: string,
  linkStripeSessionOnReport: boolean,
): Promise<CreatedPendingReport> {
  const admin = createAdminClient();
  const websiteHost = normalizeWebsiteHost(new URL(input.websiteUrl).hostname);
  const customerEmail = input.customerEmail.toLowerCase();

  const accessToken = generateReportAccessToken();
  const accessTokenHash = hashReportAccessToken(accessToken);

  const { data: business, error: businessError } = await admin
    .from("businesses")
    .insert({
      name: input.businessName,
      website_url: input.websiteUrl,
      website_host: websiteHost,
      industry: input.industry,
      location: input.location,
      service_focus: input.serviceFocus ?? null,
      customer_email: customerEmail,
    })
    .select("id")
    .single();

  if (businessError || !business) {
    throw new Error(`Failed to create business: ${businessError?.message}`);
  }

  const { data: report, error: reportError } = await admin
    .from("reports")
    .insert({
      business_id: business.id,
      customer_email: customerEmail,
      status: "pending_payment",
      access_token_hash: accessTokenHash,
      ...(linkStripeSessionOnReport
        ? { stripe_checkout_session_id: paymentSessionId }
        : {}),
    })
    .select("id")
    .single();

  if (reportError || !report) {
    throw new Error(`Failed to create report: ${reportError?.message}`);
  }

  const { error: paymentError } = await admin.from("payments").insert({
    report_id: report.id,
    amount_pence: REPORT_PRICE_PENCE,
    currency: REPORT_CURRENCY,
    stripe_checkout_session_id: paymentSessionId,
    status: "pending",
  });

  if (paymentError) {
    throw new Error(`Failed to create payment: ${paymentError.message}`);
  }

  await persistReportAccessToken(report.id, accessToken);

  return { reportId: report.id, accessToken };
}