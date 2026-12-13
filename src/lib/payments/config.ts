import "server-only";

import { getStripeSecretKey } from "@/src/lib/stripe/secret-key";

export type PaymentsProvider = "stripe" | "none";

export function getPaymentsProvider(): PaymentsProvider {
  const explicit = process.env.PAYMENTS_PROVIDER?.trim().toLowerCase();
  if (explicit === "stripe") {
    return "stripe";
  }
  if (explicit === "none") {
    return "none";
  }

  return getStripeSecretKey() ? "stripe" : "none";
}

export function isStripePaymentsEnabled(): boolean {
  return getPaymentsProvider() === "stripe";
}