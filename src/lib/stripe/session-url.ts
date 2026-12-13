import "server-only";

import { getStripe } from "./client";

export async function getCheckoutSessionUrl(
  sessionId: string,
): Promise<string | null> {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.status !== "open" || !session.url) {
    return null;
  }
  return session.url;
}