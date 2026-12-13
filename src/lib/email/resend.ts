import "server-only";

import { Resend } from "resend";
import { createAdminClient } from "@/src/lib/supabase/admin";
import { getRequiredEnv } from "@/src/lib/supabase/env";

let resendClient: Resend | null = null;

export function isResendConfigured(): boolean {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  return Boolean(key && from);
}

function getResend(): Resend {
  if (!resendClient) {
    resendClient = new Resend(getRequiredEnv("RESEND_API_KEY"));
  }
  return resendClient;
}

function getAppUrl(): string {
  return getRequiredEnv("NEXT_PUBLIC_APP_URL").replace(/\/$/, "");
}

export async function sendTransactionalEmail(options: {
  reportId: string;
  to: string;
  subject: string;
  text: string;
}): Promise<"sent" | "skipped" | "failed"> {
  if (!isResendConfigured()) {
    return "skipped";
  }

  const from = getRequiredEnv("RESEND_FROM_EMAIL");

  try {
    const resend = getResend();
    const { error } = await resend.emails.send({
      from,
      to: options.to,
      subject: options.subject,
      text: options.text,
    });

    if (error) {
      throw new Error(error.message);
    }

    await clearReportEmailError(options.reportId);
    return "sent";
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown email error";
    await setReportEmailError(options.reportId, message);
    return "failed";
  }
}

export async function setReportEmailError(
  reportId: string,
  message: string,
): Promise<void> {
  const admin = createAdminClient();
  await admin
    .from("reports")
    .update({ status_email_error: message })
    .eq("id", reportId);
}

export async function clearReportEmailError(reportId: string): Promise<void> {
  const admin = createAdminClient();
  await admin
    .from("reports")
    .update({ status_email_error: null })
    .eq("id", reportId);
}

export function statusPageUrl(accessToken: string): string {
  return `${getAppUrl()}/reports/${accessToken}`;
}

export function pdfDownloadUrl(accessToken: string): string {
  return `${getAppUrl()}/api/reports/${accessToken}/pdf`;
}