/**
 * Pre-flight checks for local MVP (env + optional live health).
 */
import "./register-server-only.ts";
import { config } from "dotenv";

config({ path: ".env.local" });

function req(name: string): string {
  const v = process.env[name]?.trim();
  if (!v) {
    throw new Error(`Missing ${name} in .env.local`);
  }
  return v;
}

async function main() {
  req("NEXT_PUBLIC_SUPABASE_URL");
  req("SUPABASE_SERVICE_ROLE_KEY");
  req("NEXT_PUBLIC_APP_URL");

  const payments = process.env.PAYMENTS_PROVIDER?.trim().toLowerCase() ?? "";
  const stripeKey =
    process.env.Strip_Key?.trim() || process.env.STRIPE_SECRET_KEY?.trim();

  if (payments === "stripe" || stripeKey) {
    if (!stripeKey) {
      throw new Error("Stripe enabled but no Strip_Key / STRIPE_SECRET_KEY");
    }
    if (!process.env.STRIPE_WEBHOOK_SECRET?.trim()) {
      console.warn(
        "WARN: STRIPE_WEBHOOK_SECRET missing — run npm run stripe:listen",
      );
    }
  }

  const resend =
    process.env.RESEND_API_KEY?.trim() &&
    process.env.RESEND_FROM_EMAIL?.trim();
  if (!resend) {
    console.warn("WARN: Resend not configured — emails skipped (bookmark status links)");
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL!.replace(/\/$/, "");
  try {
    const res = await fetch(`${appUrl}/api/health`, { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      console.log("OK: dev server health", await res.json());
    } else {
      console.warn("WARN: dev server returned", res.status, "(run npm run dev)");
    }
  } catch {
    console.warn("WARN: dev server not reachable at", appUrl, "(run npm run dev)");
  }

  console.log("Smoke checks passed.");
  console.log("Research:", process.env.RESEARCH_MODE ?? "stub (default)");
  console.log(
    "Payments:",
    payments === "stripe" ? "Stripe Checkout" : "dev skip (PAYMENTS_PROVIDER=none)",
  );
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});