import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getPaymentsProvider } from "./config";

describe("getPaymentsProvider", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns none when explicitly set", () => {
    vi.stubEnv("PAYMENTS_PROVIDER", "none");
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_abc");
    expect(getPaymentsProvider()).toBe("none");
  });

  it("returns stripe when explicitly set", () => {
    vi.stubEnv("PAYMENTS_PROVIDER", "stripe");
    expect(getPaymentsProvider()).toBe("stripe");
  });

  it("returns none without stripe key when unset", () => {
    vi.stubEnv("PAYMENTS_PROVIDER", undefined);
    vi.stubEnv("STRIPE_SECRET_KEY", undefined);
    vi.stubEnv("Strip_Key", undefined);
    expect(getPaymentsProvider()).toBe("none");
  });

  it("returns stripe when only Strip_Key is set", () => {
    vi.stubEnv("PAYMENTS_PROVIDER", undefined);
    vi.stubEnv("STRIPE_SECRET_KEY", undefined);
    vi.stubEnv("Strip_Key", "sk_test_from_alias");
    expect(getPaymentsProvider()).toBe("stripe");
  });
});