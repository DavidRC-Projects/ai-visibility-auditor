import "server-only";

import { createGeminiProvider } from "./gemini";
import { createOpenAiProvider } from "./openai";
import { createStubProvider } from "./stub";
import {
  getResearchExecutionMode,
  type ResearchExecutionMode,
} from "@/src/lib/research/research-mode";

export { getResearchExecutionMode };
import {
  PROVIDER_NAMES,
  type ProviderName,
  type ResearchProvider,
} from "./types";

export type { ResearchExecutionMode };

export type RegisteredProvider = {
  name: ProviderName;
  provider: ResearchProvider;
  live: boolean;
};

function createLiveProvider(name: ProviderName): ResearchProvider {
  switch (name) {
    case "openai":
      return createOpenAiProvider();
    case "gemini":
      return createGeminiProvider();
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