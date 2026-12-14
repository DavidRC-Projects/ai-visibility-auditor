import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { PROVIDER_NAMES } from "./types";
import { getRegisteredProviders, getResearchExecutionMode } from "./registry";

describe("getRegisteredProviders", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("registers only OpenAI and Gemini (no Perplexity)", () => {
    vi.stubEnv("RESEARCH_MODE", "stub");
    const providers = getRegisteredProviders();
    expect(providers.map((p) => p.name)).toEqual(["openai", "gemini"]);
    expect(PROVIDER_NAMES).toEqual(["openai", "gemini"]);
    expect(PROVIDER_NAMES).not.toContain("perplexity");
  });

  it("schedules two providers per query in stub mode", () => {
    vi.stubEnv("RESEARCH_MODE", "stub");
    expect(getRegisteredProviders()).toHaveLength(2);
    expect(getResearchExecutionMode()).toBe("stub");
  });
});