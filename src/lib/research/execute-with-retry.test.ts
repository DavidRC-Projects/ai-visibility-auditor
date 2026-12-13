import { describe, expect, it, vi } from "vitest";

import { executeWithRetry } from "./execute-with-retry";
import { ProviderPermanentError, ProviderRetryableError } from "./providers/types";

describe("executeWithRetry", () => {
  it("retries retryable errors then succeeds", async () => {
    const fn = vi
      .fn()
      .mockRejectedValueOnce(new ProviderRetryableError("rate limit"))
      .mockResolvedValue("ok");

    const result = await executeWithRetry(fn, { maxAttempts: 3, baseDelayMs: 1 });
    expect(result).toBe("ok");
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("does not retry permanent errors", async () => {
    const fn = vi.fn().mockRejectedValue(new ProviderPermanentError("bad request"));
    await expect(executeWithRetry(fn, { maxAttempts: 3, baseDelayMs: 1 })).rejects.toThrow(
      "bad request",
    );
    expect(fn).toHaveBeenCalledTimes(1);
  });
});