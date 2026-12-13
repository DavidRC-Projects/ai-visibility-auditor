import "server-only";

import Stripe from "stripe";

import { getStripeSecretKey } from "./secret-key";

let stripeClient: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeClient) {
    const key = getStripeSecretKey();
    if (!key) {
      throw new Error(
        "Stripe secret key is not configured (set STRIPE_SECRET_KEY or Strip_Key)",
      );
    }
    stripeClient = new Stripe(key);
  }
  return stripeClient;
}

export { REPORT_CURRENCY, REPORT_PRICE_PENCE } from "@/src/lib/payments/constants";