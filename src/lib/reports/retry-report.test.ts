import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const scheduleReportProcessing = vi.fn();
const transitionReport = vi.fn();

vi.mock("@/src/lib/pipeline/schedule", () => ({
  scheduleReportProcessing: (...args: unknown[]) =>
    scheduleReportProcessing(...args),
}));

vi.mock("@/src/lib/payments/config", () => ({
  getPaymentsProvider: vi.fn(() => "none"),
}));

vi.mock("./enqueue", () => ({
  transitionReport: (...args: unknown[]) => transitionReport(...args),
}));

const maybeSingle = vi.fn();
const eqHash = vi.fn(() => ({ maybeSingle }));
const select = vi.fn(() => ({ eq: eqHash }));
const from = vi.fn(() => ({ select }));

vi.mock("@/src/lib/supabase/admin", () => ({
  createAdminClient: () => ({ from }),
}));

import { getPaymentsProvider } from "@/src/lib/payments/config";
import { retryFailedReport } from "./retry-report";

describe("retryFailedReport", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    eqHash.mockReturnValue({ maybeSingle });
    from.mockReturnValue({ select });
    select.mockReturnValue({ eq: eqHash });
    vi.mocked(getPaymentsProvider).mockReturnValue("none");
  });

  it("re-queues a failed report", async () => {
    maybeSingle.mockResolvedValue({
      data: { id: "rep-1", status: "failed" },
      error: null,
    });

    const result = await retryFailedReport("token-abc");

    expect(result).toEqual({ ok: true });
    expect(transitionReport).toHaveBeenCalledWith("rep-1", "failed", "queued");
    expect(scheduleReportProcessing).toHaveBeenCalledWith("rep-1");
  });

  it("refuses when not in dev payments mode", async () => {
    vi.mocked(getPaymentsProvider).mockReturnValue("stripe");

    const result = await retryFailedReport("token-abc");

    expect(result.ok).toBe(false);
    expect(transitionReport).not.toHaveBeenCalled();
  });
});