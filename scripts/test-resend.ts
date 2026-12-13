/**
 * Send a test email via Resend (requires RESEND_API_KEY + RESEND_FROM_EMAIL).
 * Usage: npm run test:resend -- your@email.com
 */
import "./register-server-only.ts";
import { config } from "dotenv";

config({ path: ".env.local" });

const to = process.argv[2];

async function main() {
  if (!to || !to.includes("@")) {
    throw new Error("Usage: npm run test:resend -- recipient@example.com");
  }

  const { isResendConfigured } = await import("../src/lib/email/resend.ts");
  const { getRequiredEnv } = await import("../src/lib/supabase/env.ts");
  const { Resend } = await import("resend");

  if (!isResendConfigured()) {
    throw new Error("Set RESEND_API_KEY and RESEND_FROM_EMAIL in .env.local");
  }

  const resend = new Resend(getRequiredEnv("RESEND_API_KEY"));
  const { error } = await resend.emails.send({
    from: getRequiredEnv("RESEND_FROM_EMAIL"),
    to,
    subject: "AI Visibility Auditor — Resend test",
    text: "If you received this, Resend is configured correctly.",
  });

  if (error) {
    throw new Error(error.message);
  }

  console.log("Sent test email to", to);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});