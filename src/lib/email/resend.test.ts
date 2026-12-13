import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { isResendConfigured } from "./resend";

describe("isResendConfigured", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is false when either variable is missing", () => {
    vi.stubEnv("RESEND_API_KEY", "re_123");
    vi.stubEnv("RESEND_FROM_EMAIL", "");
    expect(isResendConfigured()).toBe(false);
  });

  it("is true when key and from are set", () => {
    vi.stubEnv("RESEND_API_KEY", "re_123");
    vi.stubEnv("RESEND_FROM_EMAIL", "Reports <onboarding@resend.dev>");
    expect(isResendConfigured()).toBe(true);
  });
});