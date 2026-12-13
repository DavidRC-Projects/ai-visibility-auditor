import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const reports = new Map<string, { id: string; status: string }>();

vi.mock("@/src/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from(table: string) {
      if (table !== "reports") throw new Error(`unexpected table ${table}`);
      return {
        update(patch: { status: string }) {
          return {
            eq(col: string, val: string) {
              return {
                eq(_col2: string, expectedStatus: string) {
                  return {
                    select: () => ({
                      maybeSingle: async () => {
                        const row = reports.get(val);
                        if (!row || row.status !== expectedStatus) {
                          return { data: null, error: null };
                        }
                        row.status = patch.status;
                        return { data: { id: val }, error: null };
                      },
                    }),
                  };
                },
              };
            },
          };
        },
      };
    },
  }),
}));

import { InvalidReportTransitionError } from "./status";
import { transitionReport } from "./enqueue";

describe("transitionReport (database optimistic update)", () => {
  beforeEach(() => {
    reports.clear();
    reports.set("rep-1", { id: "rep-1", status: "queued" });
  });

  it("updates status when the current value matches", async () => {
    await transitionReport("rep-1", "queued", "crawling");
    expect(reports.get("rep-1")?.status).toBe("crawling");
  });

  it("throws when the transition is illegal", async () => {
    await expect(
      transitionReport("rep-1", "queued", "completed"),
    ).rejects.toBeInstanceOf(InvalidReportTransitionError);
    expect(reports.get("rep-1")?.status).toBe("queued");
  });

  it("throws when the row is not in the expected status", async () => {
    reports.get("rep-1")!.status = "researching";
    await expect(
      transitionReport("rep-1", "queued", "crawling"),
    ).rejects.toThrow(/not in expected status/);
    expect(reports.get("rep-1")?.status).toBe("researching");
  });
});