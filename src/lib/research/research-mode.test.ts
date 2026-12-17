import { afterEach, describe, expect, it, vi } from "vitest";

import { getResearchExecutionMode, providerApiKeysConfigured } from "./research-mode";

describe("research mode env", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("respects explicit RESEARCH_MODE", () => {
    vi.stubEnv("RESEARCH_MODE", "live");
    vi.stubEnv("OPENAI_API_KEY", undefined);
    expect(getResearchExecutionMode()).toBe("live");
  });

  it("defaults to stub without keys", () => {
    vi.stubEnv("RESEARCH_MODE", undefined);
    vi.stubEnv("OPENAI_API_KEY", undefined);
    vi.stubEnv("GEMINI_API_KEY", undefined);
    expect(getResearchExecutionMode()).toBe("stub");
  });

  it("infers live when keys present and mode unset", () => {
    vi.stubEnv("RESEARCH_MODE", undefined);
    vi.stubEnv("OPENAI_API_KEY", "sk-test");
    expect(getResearchExecutionMode()).toBe("live");
    expect(providerApiKeysConfigured().openai).toBe(true);
  });
});