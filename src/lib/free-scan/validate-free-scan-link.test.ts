import { describe, expect, it, vi, beforeEach } from "vitest";

import { freeScanIdFromFormValue, resolveFreeScanForCheckout } from "./validate-free-scan-link";

const mockMaybeSingle = vi.fn();
const mockEq = vi.fn(() => ({ maybeSingle: mockMaybeSingle }));
const mockSelect = vi.fn(() => ({ eq: mockEq }));
const mockFrom = vi.fn(() => ({ select: mockSelect }));

vi.mock("@/src/lib/supabase/admin", () => ({
  createAdminClient: () => ({ from: mockFrom }),
}));

describe("freeScanIdFromFormValue", () => {
  it("returns undefined for blank values", () => {
    expect(freeScanIdFromFormValue(undefined)).toBeUndefined();
    expect(freeScanIdFromFormValue("  ")).toBeUndefined();
  });
});

describe("resolveFreeScanForCheckout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects invalid UUIDs", async () => {
    const result = await resolveFreeScanForCheckout({
      freeScanId: "not-a-uuid",
      customerEmail: "a@b.com",
      websiteUrl: "https://example.com",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toMatch(/Invalid/);
    }
  });

  it("links when email and host match and scan is active", async () => {
    const id = "11111111-1111-4111-8111-111111111111";
    mockMaybeSingle.mockResolvedValue({
      data: {
        id,
        customer_email: "owner@biz.com",
        website_url: "https://www.example.com",
        expires_at: new Date(Date.now() + 86400000).toISOString(),
      },
      error: null,
    });

    const result = await resolveFreeScanForCheckout({
      freeScanId: id,
      customerEmail: "owner@biz.com",
      websiteUrl: "https://example.com/page",
    });
    expect(result).toEqual({ ok: true, freeScanId: id });
  });

  it("rejects mismatched email", async () => {
    const id = "11111111-1111-4111-8111-111111111111";
    mockMaybeSingle.mockResolvedValue({
      data: {
        id,
        customer_email: "owner@biz.com",
        website_url: "https://example.com",
        expires_at: new Date(Date.now() + 86400000).toISOString(),
      },
      error: null,
    });

    const result = await resolveFreeScanForCheckout({
      freeScanId: id,
      customerEmail: "other@biz.com",
      websiteUrl: "https://example.com",
    });
    expect(result.ok).toBe(false);
  });
});