import "server-only";

import { createGeminiProvider } from "./gemini";
import { createOpenAiProvider } from "./openai";
import { createPerplexityProvider } from "./perplexity";
import { createStubProvider } from "./stub";
import {
  PROVIDER_NAMES,
  type ProviderName,
  type ResearchProvider,
} from "./types";

export type ResearchExecutionMode = "stub" | "live";

export type RegisteredProvider = {
  name: ProviderName;
  provider: ResearchProvider;
  live: boolean;
};

export function getResearchExecutionMode(): ResearchExecutionMode {
  const explicit = process.env.RESEARCH_MODE?.trim().toLowerCase();
  if (explicit === "stub" || explicit === "live") {
    return explicit;
  }

  const anyConfigured = PROVIDER_NAMES.some((name) =>
    createLiveProvider(name).isConfigured(),
  );
  return anyConfigured ? "live" : "stub";
}

function createLiveProvider(name: ProviderName): ResearchProvider {
  switch (name) {
    case "openai":
      return createOpenAiProvider();
    case "gemini":
      return createGeminiProvider();
    case "perplexity":
      return createPerplexityProvider();
  }
}

export function getRegisteredProviders(): RegisteredProvider[] {
  const mode = getResearchExecutionMode();

  if (mode === "stub") {
    return PROVIDER_NAMES.map((name) => ({
      name,
      provider: createStubProvider(name),
      live: false,
    }));
  }

  return PROVIDER_NAMES.map((name) => {
    const live = createLiveProvider(name);
    return {
      name,
      provider: live.isConfigured() ? live : createStubProvider(name),
      live: live.isConfigured(),
    };
  });
}