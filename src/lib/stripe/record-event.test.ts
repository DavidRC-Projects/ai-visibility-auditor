import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const eventIds = new Set<string>();

vi.mock("@/src/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from(table: string) {
      if (table !== "stripe_events") throw new Error(`unexpected table ${table}`);
      return {
        insert: async ({ id }: { id: string }) => {
          if (eventIds.has(id)) {
            return { error: { code: "23505" } };
          }
          eventIds.add(id);
          return { error: null };
        },
      };
    },
  }),
}));

import { recordStripeEvent } from "./record-event";

describe("recordStripeEvent", () => {
  beforeEach(() => {
    eventIds.clear();
  });

  it("inserts a new event id", async () => {
    const result = await recordStripeEvent({ id: "evt_1", type: "test" });
    expect(result).toBe("inserted");
  });

  it("returns duplicate on primary key conflict", async () => {
    await recordStripeEvent({ id: "evt_1", type: "test" });
    const result = await recordStripeEvent({ id: "evt_1", type: "test" });
    expect(result).toBe("duplicate");
  });
});