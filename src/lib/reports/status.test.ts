import { describe, expect, it } from "vitest";

import {
  REPORT_STATUSES,
  InvalidReportTransitionError,
  activeCustomerStepIndex,
  assertReportTransition,
  canTransition,
  customerStatusHeadline,
  timestampFieldForTransition,
} from "./status";

const PIPELINE_FORWARD: [from: string, to: string][] = [
  ["pending_payment", "paid"],
  ["paid", "queued"],
  ["queued", "crawling"],
  ["crawling", "discovering_competitors"],
  ["discovering_competitors", "researching"],
  ["researching", "analysing"],
  ["analysing", "generating_pdf"],
  ["generating_pdf", "completed"],
];

describe("report status transitions", () => {
  it("defines transitions for every status", () => {
    for (const status of REPORT_STATUSES) {
      expect(canTransition(status, status)).toBe(false);
      if (status === "cancelled" || status === "refunded") {
        expect(customerStatusHeadline(status)).toBeTruthy();
      }
    }
  });

  it("allows the happy-path pipeline", () => {
    for (const [from, to] of PIPELINE_FORWARD) {
      expect(canTransition(from as never, to as never)).toBe(true);
    }
  });

  it("allows payment flow edges", () => {
    expect(canTransition("pending_payment", "paid")).toBe(true);
    expect(canTransition("paid", "queued")).toBe(true);
    expect(canTransition("pending_payment", "cancelled")).toBe(true);
  });

  it("blocks completed from reverting except refunded", () => {
    expect(canTransition("completed", "analysing")).toBe(false);
    expect(canTransition("completed", "refunded")).toBe(true);
  });

  it("blocks skipping pipeline stages", () => {
    expect(canTransition("queued", "researching")).toBe(false);
    expect(canTransition("pending_payment", "queued")).toBe(false);
  });

  it("throws on illegal transitions", () => {
    expect(() => assertReportTransition("pending_payment", "completed")).toThrow(
      InvalidReportTransitionError,
    );
  });

  it("maps customer headlines", () => {
    expect(customerStatusHeadline("researching")).toBe(
      "Testing AI search providers",
    );
    expect(customerStatusHeadline("failed")).toContain("Could not finish");
  });

  it("marks terminal and retry states as inactive on the stepper", () => {
    expect(activeCustomerStepIndex("failed")).toBe(-1);
    expect(activeCustomerStepIndex("retrying")).toBe(-1);
    expect(activeCustomerStepIndex("refunded")).toBe(-1);
  });

  it("sets timestamps only on specific transitions", () => {
    expect(timestampFieldForTransition("paid")).toBe("paid_at");
    expect(timestampFieldForTransition("queued")).toBe("queued_at");
    expect(timestampFieldForTransition("completed")).toBe("completed_at");
    expect(timestampFieldForTransition("crawling")).toBeNull();
  });
});