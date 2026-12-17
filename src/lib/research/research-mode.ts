export type ResearchExecutionMode = "stub" | "live";

export function getResearchExecutionModeFromEnv(
  env: NodeJS.ProcessEnv,
): ResearchExecutionMode {
  const explicit = env.RESEARCH_MODE?.trim().toLowerCase();
  if (explicit === "stub" || explicit === "live") {
    return explicit;
  }

  const keys = providerApiKeysConfiguredFromEnv(env);
  return keys.openai || keys.gemini ? "live" : "stub";
}

export function getResearchExecutionMode(): ResearchExecutionMode {
  return getResearchExecutionModeFromEnv(process.env);
}

export function providerApiKeysConfiguredFromEnv(
  env: NodeJS.ProcessEnv,
): { openai: boolean; gemini: boolean } {
  return {
    openai: Boolean(env.OPENAI_API_KEY?.trim()),
    gemini: Boolean(env.GEMINI_API_KEY?.trim()),
  };
}

export function providerApiKeysConfigured(): { openai: boolean; gemini: boolean } {
  return providerApiKeysConfiguredFromEnv(process.env);
}