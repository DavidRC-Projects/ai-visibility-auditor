import "server-only";

import { getStripe, REPORT_CURRENCY, REPORT_PRICE_PENCE } from "./client";
import { PRODUCT_REPORT_LABEL } from "@/src/lib/brand/product";
import { getRequiredEnv } from "@/src/lib/supabase/env";

export async function createReportCheckoutSession(options: {
  reportId: string;
  customerEmail: string;
  accessToken: string;
  freeScanId?: string;
}): Promise<{ sessionId: string; url: string }> {
  const stripe = getStripe();
  const appUrl = getRequiredEnv("NEXT_PUBLIC_APP_URL").replace(/\/$/, "");

  const session = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      customer_email: options.customerEmail,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: REPORT_CURRENCY,
            unit_amount: REPORT_PRICE_PENCE,
            product_data: {
              name: PRODUCT_REPORT_LABEL,
              description:
                "Missed customer opportunities across ChatGPT (OpenAI) and Gemini with a personalised fix plan",
            },
          },
        },
      ],
      metadata: {
        report_id: options.reportId,
        ...(options.freeScanId ? { free_scan_id: options.freeScanId } : {}),
      },
      success_url: `${appUrl}/checkout/return?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/?cancelled=1`,
    },
    {
      idempotencyKey: `report-checkout-${options.reportId}`,
    },
  );

  if (!session.url) {
    throw new Error("Stripe did not return a Checkout URL");
  }

  return { sessionId: session.id, url: session.url };
}

export async function isCheckoutSessionOpen(sessionId: string): Promise<boolean> {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  return session.status === "open";
}