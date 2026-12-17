import { describe, expect, it } from "vitest";

import { assessDeploymentReadiness } from "./deployment-readiness";

function baseEnv(overrides: Record<string, string | undefined> = {}): NodeJS.ProcessEnv {
  return {
    NODE_ENV: "test",
    VERCEL_ENV: "production",
    NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon",
    SUPABASE_SERVICE_ROLE_KEY: "service",
    NEXT_PUBLIC_APP_URL: "https://glassline.example.com",
    RESEARCH_MODE: "live",
    OPENAI_API_KEY: "sk-test",
    GEMINI_API_KEY: "gem-test",
    PAYMENTS_PROVIDER: "stripe",
    STRIPE_SECRET_KEY: "sk_live_test",
    STRIPE_WEBHOOK_SECRET: "whsec_test",
    CRON_SECRET: "cron",
    ...overrides,
  };
}

describe("assessDeploymentReadiness", () => {
  it("is launch ready with full production config", () => {
    const r = assessDeploymentReadiness(baseEnv());
    expect(r.launchReady).toBe(true);
    expect(r.blockers).toHaveLength(0);
  });

  it("blocks live research without API keys", () => {
    const r = assessDeploymentReadiness(
      baseEnv({ OPENAI_API_KEY: "", GEMINI_API_KEY: "" }),
    );
    expect(r.launchReady).toBe(false);
    expect(r.blockers.some((b) => b.includes("OPENAI"))).toBe(true);
  });

  it("warns on stub mode in production", () => {
    const r = assessDeploymentReadiness(
      baseEnv({ RESEARCH_MODE: "stub", OPENAI_API_KEY: undefined, GEMINI_API_KEY: undefined }),
    );
    expect(r.warnings.some((w) => w.includes("stub"))).toBe(true);
  });
});