/**
 * Smoke-check a deployed app (default: NEXT_PUBLIC_APP_URL from .env.local).
 *
 * Usage:
 *   npm run smoke:prod
 *   npm run smoke:prod -- https://your-app.vercel.app
 */
import { config } from "dotenv";

config({ path: ".env.local" });

async function main() {
  const arg = process.argv[2]?.trim();
  const appUrl = (arg || process.env.NEXT_PUBLIC_APP_URL)?.replace(/\/$/, "");

  if (!appUrl || !/^https?:\/\//i.test(appUrl)) {
    throw new Error(
      "Pass production URL: npm run smoke:prod -- https://your-app.vercel.app",
    );
  }

  const res = await fetch(`${appUrl}/api/health`, {
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    throw new Error(`Health check failed: ${res.status} ${res.statusText}`);
  }

  const body = await res.json();
  console.log("OK:", appUrl, body);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});