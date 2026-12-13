import { NextResponse } from "next/server";

import { getRequiredEnv } from "@/src/lib/supabase/env";
import {
  constructStripeEvent,
  handleStripeWebhookEvent,
} from "@/src/lib/stripe/webhook";

/** Allows `after()` inline pipeline to finish on Pro; Hobby still capped by plan limits. */
export const maxDuration = 60;

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const payload = await request.text();
  let event;

  try {
    event = constructStripeEvent(
      payload,
      signature,
      getRequiredEnv("STRIPE_WEBHOOK_SECRET"),
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const result = await handleStripeWebhookEvent(event);

  if (!result.ok) {
    return NextResponse.json(
      { error: result.message },
      { status: result.status },
    );
  }

  return NextResponse.json({ received: true, duplicate: result.duplicate });
}