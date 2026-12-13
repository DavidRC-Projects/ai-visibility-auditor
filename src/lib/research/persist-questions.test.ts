import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const deletedReportIds: string[] = [];
const insertedRows: unknown[] = [];

vi.mock("@/src/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from(table: string) {
      if (table === "search_queries") {
        return {
          delete: () => ({
            eq: (_col: string, reportId: string) => {
              deletedReportIds.push(reportId);
              return Promise.resolve({ error: null });
            },
          }),
          insert: async (rows: unknown) => {
            insertedRows.push(rows);
            return { error: null };
          },
        };
      }
      throw new Error(`unexpected table ${table}`);
    },
  }),
}));

import { persistSearchQuestionsForReport } from "./persist-questions";

describe("persistSearchQuestionsForReport", () => {
  beforeEach(() => {
    deletedReportIds.length = 0;
    insertedRows.length = 0;
  });

  it("replaces prior questions for the report", async () => {
    const count = await persistSearchQuestionsForReport("report-abc", {
      industry: "Plumbing",
      location: "London",
      businessName: "Example Ltd",
    });

    expect(count).toBe(10);
    expect(deletedReportIds).toEqual(["report-abc"]);
    expect(insertedRows).toHaveLength(1);
    const rows = insertedRows[0] as { report_id: string }[];
    expect(rows).toHaveLength(10);
    expect(rows[0].report_id).toBe("report-abc");
  });
});