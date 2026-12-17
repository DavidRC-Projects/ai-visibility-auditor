import {
  getResearchExecutionModeFromEnv,
  providerApiKeysConfiguredFromEnv,
} from "@/src/lib/research/research-mode";

export type PaymentsProviderEnv = "stripe" | "none";

export type DeploymentReadiness = {
  /** True when there are no launch blockers (warnings may still exist). */
  launchReady: boolean;
  environment: string;
  research: {
    mode: ReturnType<typeof getResearchExecutionModeFromEnv>;
    openaiKey: boolean;
    geminiKey: boolean;
  };
  payments: {
    provider: PaymentsProviderEnv;
    webhookSecret: boolean;
    publishableKeyHint: boolean;
  };
  publicConfig: {
    supabaseUrl: boolean;
    supabaseAnon: boolean;
    appUrl: string | null;
  };
  cronSecret: boolean;
  warnings: string[];
  blockers: string[];
};

function stripeSecretFromEnv(env: NodeJS.ProcessEnv): string | undefined {
  return env.STRIPE_SECRET_KEY?.trim() || env.Strip_Key?.trim() || undefined;
}

export function getPaymentsProviderEnv(env: NodeJS.ProcessEnv = process.env): PaymentsProviderEnv {
  const explicit = env.PAYMENTS_PROVIDER?.trim().toLowerCase();
  if (explicit === "stripe") {
    return "stripe";
  }
  if (explicit === "none") {
    return "none";
  }
  return stripeSecretFromEnv(env) ? "stripe" : "none";
}

export function assessDeploymentReadiness(
  env: NodeJS.ProcessEnv = process.env,
): DeploymentReadiness {
  const vercelEnv = env.VERCEL_ENV?.trim() || "development";
  const isProduction = vercelEnv === "production";

  const researchMode = getResearchExecutionModeFromEnv(env);
  const keys = providerApiKeysConfiguredFromEnv(env);
  const paymentsProvider = getPaymentsProviderEnv(env);
  const webhookSecret = Boolean(env.STRIPE_WEBHOOK_SECRET?.trim());
  const appUrl = env.NEXT_PUBLIC_APP_URL?.trim() || null;

  const warnings: string[] = [];
  const blockers: string[] = [];

  if (!env.NEXT_PUBLIC_SUPABASE_URL?.trim()) {
    blockers.push("NEXT_PUBLIC_SUPABASE_URL is not set.");
  }
  if (!env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()) {
    blockers.push("NEXT_PUBLIC_SUPABASE_ANON_KEY is not set.");
  }
  if (!env.SUPABASE_SERVICE_ROLE_KEY?.trim()) {
    blockers.push("SUPABASE_SERVICE_ROLE_KEY is not set.");
  }

  if (isProduction) {
    if (!appUrl || /localhost|127\.0\.0\.1/i.test(appUrl)) {
      blockers.push("NEXT_PUBLIC_APP_URL must be your public production URL.");
    }
    if (!env.CRON_SECRET?.trim()) {
      warnings.push("CRON_SECRET is not set; expired reports and free scans will not purge on schedule.");
    }
    if (researchMode === "stub") {
      warnings.push("RESEARCH_MODE is stub (or unset); customers see simulated AI answers, not live APIs.");
    }
    if (paymentsProvider === "none") {
      warnings.push("PAYMENTS_PROVIDER is none; checkout runs in dev skip-payment mode.");
    }
  }

  if (researchMode === "live") {
    if (!keys.openai) {
      blockers.push("RESEARCH_MODE=live but OPENAI_API_KEY is missing.");
    }
    if (!keys.gemini) {
      blockers.push("RESEARCH_MODE=live but GEMINI_API_KEY is missing.");
    }
  }

  if (paymentsProvider === "stripe") {
    if (!stripeSecretFromEnv(env)) {
      blockers.push("PAYMENTS_PROVIDER=stripe but Stripe secret key is missing.");
    }
    if (!webhookSecret) {
      blockers.push("Stripe payments enabled but STRIPE_WEBHOOK_SECRET is missing.");
    }
  }

  return {
    launchReady: blockers.length === 0,
    environment: vercelEnv,
    research: {
      mode: researchMode,
      openaiKey: keys.openai,
      geminiKey: keys.gemini,
    },
    payments: {
      provider: paymentsProvider,
      webhookSecret,
      publishableKeyHint: Boolean(env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim()),
    },
    publicConfig: {
      supabaseUrl: Boolean(env.NEXT_PUBLIC_SUPABASE_URL?.trim()),
      supabaseAnon: Boolean(env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()),
      appUrl,
    },
    cronSecret: Boolean(env.CRON_SECRET?.trim()),
    warnings,
    blockers,
  };
}