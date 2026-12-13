import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const reports = new Map<string, { access_token_hash: string }>();
const tokens = new Map<string, string>();

vi.mock("@/src/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from(table: string) {
      if (table === "reports") {
        return {
          update: (patch: { access_token_hash: string }) => ({
            eq: (_col: string, reportId: string) => {
              reports.set(reportId, { access_token_hash: patch.access_token_hash });
              return Promise.resolve({ error: null });
            },
          }),
        };
      }
      if (table === "report_status_tokens") {
        return {
          upsert: (
            row: { report_id: string; token: string },
            _opts: { onConflict: string },
          ) => {
            tokens.set(row.report_id, row.token);
            return Promise.resolve({ error: null });
          },
          select: () => ({
            eq: (_col: string, reportId: string) => ({
              maybeSingle: async () => ({
                data: tokens.has(reportId) ? { token: tokens.get(reportId) } : null,
                error: null,
              }),
            }),
          }),
        };
      }
      throw new Error(`unexpected table ${table}`);
    },
  }),
}));

import { hashReportAccessToken } from "./access-token";
import { getReportAccessToken, persistReportAccessToken } from "./store-token";

describe("report access token storage", () => {
  beforeEach(() => {
    reports.clear();
    tokens.clear();
  });

  it("stores hash on reports and plaintext in report_status_tokens", async () => {
    await persistReportAccessToken("rep-1", "secret-token-value");

    expect(reports.get("rep-1")?.access_token_hash).toBe(
      hashReportAccessToken("secret-token-value"),
    );
    expect(await getReportAccessToken("rep-1")).toBe("secret-token-value");
  });
});