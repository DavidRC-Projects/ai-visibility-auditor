import { beforeEach, describe, expect, it, vi } from "vitest";

import { purgeExpiredFreeScans } from "./purge-expired";

const mockSelect = vi.fn();
const mockLt = vi.fn(() => ({ select: mockSelect }));
const mockDelete = vi.fn(() => ({ lt: mockLt }));
const mockFrom = vi.fn(() => ({ delete: mockDelete }));

vi.mock("@/src/lib/supabase/admin", () => ({
  createAdminClient: () => ({ from: mockFrom }),
}));

describe("purgeExpiredFreeScans", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deletes rows past expires_at and returns count", async () => {
    mockSelect.mockResolvedValue({
      data: [{ id: "a" }, { id: "b" }],
      error: null,
    });

    const count = await purgeExpiredFreeScans();
    expect(count).toBe(2);
    expect(mockFrom).toHaveBeenCalledWith("free_scans");
    expect(mockLt).toHaveBeenCalledWith("expires_at", expect.any(String));
  });

  it("throws when delete fails", async () => {
    mockSelect.mockResolvedValue({ data: null, error: { message: "db down" } });
    await expect(purgeExpiredFreeScans()).rejects.toThrow(/purge expired free scans/);
  });
});