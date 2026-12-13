import "server-only";

/** Prefer STRIPE_SECRET_KEY; also accept Strip_Key in .env.local if you use that name. */
export function getStripeSecretKey(): string | undefined {
  const standard = process.env.STRIPE_SECRET_KEY?.trim();
  if (standard) {
    return standard;
  }
  return process.env.Strip_Key?.trim() || undefined;
}