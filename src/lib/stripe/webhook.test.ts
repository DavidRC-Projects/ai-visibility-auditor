import { beforeEach, describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";

vi.mock("server-only", () => ({}));

const adminState = {
  stripeEvents: new Set<string>(),
  reports: new Map<
    string,
    {
      id: string;
      status: string;
      customer_email: string;
      stripe_checkout_session_id: string | null;
      businesses: { name: string };
    }
  >(),
  payments: new Map<
    string,
    {
      report_id: string;
      stripe_checkout_session_id: string;
      status: string;
      stripe_payment_intent_id: string | null;
    }
  >(),
  tokens: new Map<string, string>(),
};

vi.mock("@/src/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from(table: string) {
      if (table === "stripe_events") {
        return {
          insert: async ({ id }: { id: string }) => {
            if (adminState.stripeEvents.has(id)) {
              return { error: { code: "23505" } };
            }
            adminState.stripeEvents.add(id);
            return { error: null };
          },
        };
      }
      if (table === "reports") {
        return {
          select: () => ({
            eq: (col: string, val: string) => ({
              maybeSingle: async () => {
                if (col === "id") {
                  const report = adminState.reports.get(val);
                  return { data: report ?? null, error: null };
                }
                if (col === "stripe_checkout_session_id") {
                  const report = [...adminState.reports.values()].find(
                    (r) => r.stripe_checkout_session_id === val,
                  );
                  return { data: report ?? null, error: null };
                }
                return { data: null, error: null };
              },
            }),
          }),
          update: (patch: Record<string, unknown>) => ({
            eq: (col: string, val: string) => {
              if (col === "id") {
                const existing = adminState.reports.get(val);
                if (existing) {
                  adminState.reports.set(val, {
                    ...existing,
                    ...patch,
                  } as typeof existing);
                }
              }
              return {
                eq: () => ({
                  select: () => ({
                    maybeSingle: async () => ({
                      data: { id: val },
                      error: null,
                    }),
                  }),
                }),
              };
            },
          }),
        };
      }
      if (table === "payments") {
        return {
          update: (patch: Record<string, unknown>) => ({
            eq: () => ({
              eq: () => Promise.resolve({ error: null }),
              then: (resolve: (v: unknown) => void) => {
                for (const payment of adminState.payments.values()) {
                  Object.assign(payment, patch);
                }
                resolve({ error: null });
              },
            }),
          }),
        };
      }
      if (table === "report_status_tokens") {
        return {
          select: () => ({
            eq: (_c: string, reportId: string) => ({
              maybeSingle: async () => ({
                data: adminState.tokens.has(reportId)
                  ? { token: adminState.tokens.get(reportId) }
                  : null,
                error: null,
              }),
            }),
          }),
        };
      }
      throw new Error(`Unexpected table ${table}`);
    },
  }),
}));

vi.mock("@/src/lib/reports/enqueue", () => ({
  transitionReport: async (reportId: string, from: string, to: string) => {
    const report = adminState.reports.get(reportId);
    if (!report || report.status !== from) {
      throw new Error("transition failed");
    }
    report.status = to;
  },
  enqueueReport: async (reportId: string) => {
    const report = adminState.reports.get(reportId);
    if (report) {
      report.status = "queued";
    }
  },
}));

vi.mock("@/src/lib/email/send-status-link", () => ({
  sendReportStatusEmail: vi.fn(),
}));

vi.mock("@/src/lib/stripe/client", () => ({
  getStripe: () => ({
    webhooks: {
      constructEvent: (payload: string, signature: string, _secret: string) => {
        if (signature !== "valid") {
          throw new Error("bad sig");
        }
        const body =
          typeof payload === "string" ? payload : Buffer.from(payload).toString();
        return JSON.parse(body) as Stripe.Event;
      },
    },
  }),
}));

import { constructStripeEvent, handleStripeWebhookEvent } from "./webhook";
import { sendReportStatusEmail } from "@/src/lib/email/send-status-link";

function seedPendingReport() {
  adminState.reports.set("rep_1", {
    id: "rep_1",
    status: "pending_payment",
    customer_email: "a@example.com",
    stripe_checkout_session_id: "cs_test_1",
    businesses: { name: "Example Plumbing Ltd" },
  });
  adminState.payments.set("pay_1", {
    report_id: "rep_1",
    stripe_checkout_session_id: "cs_test_1",
    status: "pending",
    stripe_payment_intent_id: null,
  });
  adminState.tokens.set("rep_1", "status-token-secret");
}

describe("stripe webhook", () => {
  beforeEach(() => {
    adminState.stripeEvents.clear();
    adminState.reports.clear();
    adminState.payments.clear();
    adminState.tokens.clear();
    vi.clearAllMocks();
  });

  it("constructs event only with valid signature", () => {
    const payload = JSON.stringify({ id: "evt_1", type: "ping" });
    expect(() =>
      constructStripeEvent(payload, "invalid", "whsec_test"),
    ).toThrow();
    const event = constructStripeEvent(payload, "valid", "whsec_test");
    expect(event.id).toBe("evt_1");
  });

  it("is idempotent for duplicate events", async () => {
    seedPendingReport();
    const event = {
      id: "evt_dup",
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_test_1",
          payment_status: "paid",
          metadata: { report_id: "rep_1" },
          payment_intent: "pi_1",
        },
      },
    } as unknown as Stripe.Event;

    const first = await handleStripeWebhookEvent(event);
    const second = await handleStripeWebhookEvent(event);

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    if (second.ok) {
      expect(second.duplicate).toBe(true);
    }
    expect(adminState.reports.get("rep_1")?.status).toBe("queued");
    expect(sendReportStatusEmail).toHaveBeenCalledTimes(1);
  });

  it("fulfills on async_payment_succeeded when paid", async () => {
    seedPendingReport();
    const event = {
      id: "evt_async",
      type: "checkout.session.async_payment_succeeded",
      data: {
        object: {
          id: "cs_test_1",
          payment_status: "paid",
          metadata: { report_id: "rep_1" },
          payment_intent: "pi_async",
        },
      },
    } as unknown as Stripe.Event;

    await handleStripeWebhookEvent(event);
    expect(adminState.reports.get("rep_1")?.status).toBe("queued");
  });

  it("does not mark unpaid sessions as paid", async () => {
    seedPendingReport();
    const event = {
      id: "evt_unpaid",
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_test_1",
          payment_status: "unpaid",
          metadata: { report_id: "rep_1" },
        },
      },
    } as unknown as Stripe.Event;

    await handleStripeWebhookEvent(event);
    expect(adminState.reports.get("rep_1")?.status).toBe("pending_payment");
  });
});