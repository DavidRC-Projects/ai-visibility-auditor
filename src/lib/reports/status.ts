export const REPORT_STATUSES = [
  "pending_payment",
  "paid",
  "queued",
  "crawling",
  "discovering_competitors",
  "researching",
  "analysing",
  "generating_pdf",
  "completed",
  "retrying",
  "failed",
  "cancelled",
  "refunded",
] as const;

export type ReportStatus = (typeof REPORT_STATUSES)[number];

export type ReportCoverage = "full" | "partial";

const TRANSITIONS: Record<ReportStatus, readonly ReportStatus[]> = {
  pending_payment: ["paid", "cancelled"],
  paid: ["queued", "refunded"],
  queued: ["crawling", "failed", "refunded"],
  crawling: [
    "discovering_competitors",
    "retrying",
    "failed",
    "refunded",
  ],
  discovering_competitors: ["researching", "retrying", "failed", "refunded"],
  researching: ["analysing", "retrying", "failed", "refunded"],
  analysing: ["generating_pdf", "retrying", "failed", "refunded"],
  generating_pdf: ["completed", "retrying", "failed", "refunded"],
  completed: ["refunded"],
  retrying: [
    "crawling",
    "researching",
    "analysing",
    "generating_pdf",
    "failed",
    "refunded",
  ],
  failed: ["queued", "refunded"],
  cancelled: [],
  refunded: [],
};

export class InvalidReportTransitionError extends Error {
  readonly from: ReportStatus;
  readonly to: ReportStatus;

  constructor(from: ReportStatus, to: ReportStatus) {
    super(`Invalid report transition: ${from} -> ${to}`);
    this.name = "InvalidReportTransitionError";
    this.from = from;
    this.to = to;
  }
}

export function assertReportTransition(
  from: ReportStatus,
  to: ReportStatus,
): void {
  const allowed = TRANSITIONS[from];
  if (!allowed.includes(to)) {
    throw new InvalidReportTransitionError(from, to);
  }
}

export function canTransition(from: ReportStatus, to: ReportStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export type CustomerFacingStep = {
  id: string;
  label: string;
  statuses: readonly ReportStatus[];
};

export const CUSTOMER_STATUS_STEPS: readonly CustomerFacingStep[] = [
  { id: "payment", label: "Awaiting payment", statuses: ["pending_payment"] },
  { id: "payment_received", label: "Payment received", statuses: ["paid", "queued"] },
  { id: "crawling", label: "Analysing website", statuses: ["crawling"] },
  {
    id: "competitors",
    label: "Identifying competitors",
    statuses: ["discovering_competitors"],
  },
  {
    id: "researching",
    label: "Testing AI search providers",
    statuses: ["researching"],
  },
  { id: "analysing", label: "Analysing results", statuses: ["analysing"] },
  {
    id: "generating_pdf",
    label: "Generating report",
    statuses: ["generating_pdf"],
  },
  { id: "complete", label: "Complete", statuses: ["completed"] },
] as const;

export function customerStatusHeadline(status: ReportStatus): string {
  if (status === "retrying") {
    return "Retrying";
  }
  if (status === "failed") {
    return "Could not finish your report";
  }
  if (status === "cancelled") {
    return "Checkout cancelled";
  }
  if (status === "refunded") {
    return "Refunded";
  }

  for (const step of CUSTOMER_STATUS_STEPS) {
    if (step.statuses.includes(status)) {
      return step.label;
    }
  }

  return "Processing";
}

export function activeCustomerStepIndex(status: ReportStatus): number {
  if (
    status === "failed" ||
    status === "cancelled" ||
    status === "refunded" ||
    status === "retrying"
  ) {
    return -1;
  }

  for (let i = 0; i < CUSTOMER_STATUS_STEPS.length; i++) {
    if (CUSTOMER_STATUS_STEPS[i].statuses.includes(status)) {
      return i;
    }
  }
  return 0;
}

export type ReportTimestampField =
  | "paid_at"
  | "queued_at"
  | "completed_at";

export function timestampFieldForTransition(
  to: ReportStatus,
): ReportTimestampField | null {
  if (to === "paid") return "paid_at";
  if (to === "queued") return "queued_at";
  if (to === "completed") return "completed_at";
  return null;
}