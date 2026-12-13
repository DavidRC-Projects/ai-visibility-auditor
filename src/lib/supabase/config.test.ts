
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRequiredEnv } from "./env";

describe("getRequiredEnv", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns the value when the environment variable exists", () => {
    vi.stubEnv("TEST_API_KEY", "test-key-123");

    expect(getRequiredEnv("TEST_API_KEY")).toBe("test-key-123");
  });

  it("throws when the environment variable is missing", () => {
    vi.stubEnv("TEST_API_KEY", undefined);

    expect(() => getRequiredEnv("TEST_API_KEY")).toThrow(
      "Missing environment variable: TEST_API_KEY",
    );
  });

  it("throws when the environment variable is empty", () => {
    vi.stubEnv("TEST_API_KEY", "");

    expect(() => getRequiredEnv("TEST_API_KEY")).toThrow(
      "Missing environment variable: TEST_API_KEY",
    );
  });

  it("throws when the environment variable contains only whitespace", () => {
    vi.stubEnv("TEST_API_KEY", "   ");

    expect(() => getRequiredEnv("TEST_API_KEY")).toThrow(
      "Missing environment variable: TEST_API_KEY",
    );
  });
});
