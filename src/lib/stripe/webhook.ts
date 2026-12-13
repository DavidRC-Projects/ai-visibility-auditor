import "server-only";

import type Stripe from "stripe";
import { enqueueReport, transitionReport } from "@/src/lib/reports/enqueue";
import type { ReportStatus } from "@/src/lib/reports/status";
import { createAdminClient } from "@/src/lib/supabase/admin";
import { sendReportStatusEmail } from "@/src/lib/email/send-status-link";
import { getReportAccessToken } from "@/src/lib/reports/store-token";
import { getStripe } from "./client";
import { recordStripeEvent } from "./record-event";

export type WebhookHandleResult =
  | { ok: true; duplicate?: boolean }
  | { ok: false; status: number; message: string };

export { recordStripeEvent } from "./record-event";

async function loadReportByCheckoutSession(sessionId: string) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("reports")
    .select(
      `
      id,
      status,
      customer_email,
      access_token_hash,
      businesses ( name )
    `,
    )
    .eq("stripe_checkout_session_id", sessionId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  return data;
}

async function fulfillPaidCheckoutSession(
  session: Stripe.Checkout.Session,
): Promise<WebhookHandleResult> {
  if (session.payment_status !== "paid") {
    return { ok: true };
  }

  const reportId = session.metadata?.report_id;
  if (!reportId) {
    return { ok: false, status: 400, message: "Missing report_id metadata" };
  }

  const admin = createAdminClient();
  const { data: report } = await admin
    .from("reports")
    .select("id, status")
    .eq("id", reportId)
    .maybeSingle();

  if (!report) {
    return { ok: false, status: 404, message: "Report not found" };
  }

  if (report.status !== "pending_payment") {
    return { ok: true };
  }

  await transitionReport(reportId, "pending_payment", "paid");

  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id ?? null;

  await admin
    .from("payments")
    .update({
      status: "paid",
      stripe_payment_intent_id: paymentIntentId,
    })
    .eq("report_id", reportId)
    .eq("stripe_checkout_session_id", session.id);

  await enqueueReport(reportId);

  const loaded = await loadReportByCheckoutSession(session.id);
  const businessRow = loaded?.businesses as
    | { name: string }
    | { name: string }[]
    | null;
  const businessName = Array.isArray(businessRow)
    ? businessRow[0]?.name
    : businessRow?.name;

  if (loaded && businessName) {
    const accessToken = await getReportAccessToken(loaded.id);
    if (accessToken) {
      await sendReportStatusEmail({
        reportId: loaded.id,
        to: loaded.customer_email,
        accessToken,
        businessName,
      });
    }
  }

  return { ok: true };
}

export async function handleStripeWebhookEvent(
  event: Stripe.Event,
): Promise<WebhookHandleResult> {
  const recorded = await recordStripeEvent(event);
  if (recorded === "duplicate") {
    return { ok: true, duplicate: true };
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object as Stripe.Checkout.Session;
      return fulfillPaidCheckoutSession(session);
    }

    case "checkout.session.async_payment_failed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const reportId = session.metadata?.report_id;
      if (!reportId) {
        return { ok: true };
      }
      const admin = createAdminClient();
      const { data: report } = await admin
        .from("reports")
        .select("status")
        .eq("id", reportId)
        .maybeSingle();
      if (report?.status === "pending_payment") {
        await admin
          .from("payments")
          .update({ status: "pending" })
          .eq("report_id", reportId);
      }
      return { ok: true };
    }

    case "checkout.session.expired": {
      const session = event.data.object as Stripe.Checkout.Session;
      const report = await loadReportByCheckoutSession(session.id);
      if (!report || report.status !== "pending_payment") {
        return { ok: true };
      }
      await transitionReport(report.id, "pending_payment", "cancelled");
      await createAdminClient()
        .from("payments")
        .update({ status: "expired" })
        .eq("report_id", report.id)
        .eq("stripe_checkout_session_id", session.id);
      return { ok: true };
    }

    case "charge.refunded": {
      const charge = event.data.object as Stripe.Charge;
      const paymentIntentId =
        typeof charge.payment_intent === "string"
          ? charge.payment_intent
          : charge.payment_intent?.id;

      if (!paymentIntentId) {
        return { ok: true };
      }

      const admin = createAdminClient();
      const { data: payment } = await admin
        .from("payments")
        .select("report_id")
        .eq("stripe_payment_intent_id", paymentIntentId)
        .maybeSingle();

      if (!payment) {
        return { ok: true };
      }

      const { data: report } = await admin
        .from("reports")
        .select("id, status")
        .eq("id", payment.report_id)
        .maybeSingle();

      if (!report) {
        return { ok: true };
      }

      const refundable: ReportStatus[] = [
        "paid",
        "queued",
        "crawling",
        "discovering_competitors",
        "researching",
        "analysing",
        "generating_pdf",
        "failed",
        "retrying",
        "completed",
      ];
      if (refundable.includes(report.status as ReportStatus)) {
        await transitionReport(
          report.id,
          report.status as ReportStatus,
          "refunded",
        );
      }

      await admin
        .from("payments")
        .update({ status: "refunded" })
        .eq("report_id", report.id);

      return { ok: true };
    }

    default:
      return { ok: true };
  }
}

export function constructStripeEvent(
  payload: string | Buffer,
  signature: string,
  webhookSecret: string,
): Stripe.Event {
  const stripe = getStripe();
  return stripe.webhooks.constructEvent(payload, signature, webhookSecret);
}
