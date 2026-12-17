/**
 * Smoke-check a deployed app (default: NEXT_PUBLIC_APP_URL from .env.local).
 *
 * Usage:
 *   npm run smoke:prod
 *   npm run smoke:prod -- https://your-app.vercel.app
 *   npm run smoke:prod -- https://your-app.vercel.app --strict
 *
 * --strict: fail when /api/health reports launch blockers (use before paid/live launch).
 */
import { config } from "dotenv";

config({ path: ".env.local" });

type HealthBody = {
  ok?: boolean;
  readiness?: {
    launchReady?: boolean;
    warnings?: string[];
    blockers?: string[];
    research?: { mode?: string };
    payments?: { provider?: string };
  };
};

async function main() {
  const argv = process.argv.slice(2);
  const strict = argv.includes("--strict");
  const arg = argv.find((a) => a.startsWith("http"));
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

  const body = (await res.json()) as HealthBody;
  console.log("OK:", appUrl, {
    research: body.readiness?.research?.mode,
    payments: body.readiness?.payments?.provider,
    launchReady: body.readiness?.launchReady,
  });

  if (body.readiness?.warnings?.length) {
    console.warn("Warnings:");
    for (const w of body.readiness.warnings) {
      console.warn(" -", w);
    }
  }

  if (body.readiness?.blockers?.length) {
    console.error("Blockers:");
    for (const b of body.readiness.blockers) {
      console.error(" -", b);
    }
    if (strict) {
      process.exit(1);
    }
  } else if (strict && !body.readiness?.launchReady) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});