import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getStripeSecretKey } from "./secret-key";

describe("getStripeSecretKey", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("prefers STRIPE_SECRET_KEY over Strip_Key", () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_standard");
    vi.stubEnv("Strip_Key", "sk_test_alias");
    expect(getStripeSecretKey()).toBe("sk_test_standard");
  });

  it("reads Strip_Key when standard name is empty", () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    vi.stubEnv("Strip_Key", "sk_test_alias");
    expect(getStripeSecretKey()).toBe("sk_test_alias");
  });
});