import {
  CUSTOMER_STATUS_STEPS,
  activeCustomerStepIndex,
  customerStatusHeadline,
  type ReportStatus,
} from "@/src/lib/reports/status";
import { customer } from "@/src/lib/brand/customer-theme";

export function ReportStatusTracker({ status }: { status: ReportStatus }) {
  const activeIndex = activeCustomerStepIndex(status);
  const headline = customerStatusHeadline(status);

  return (
    <section className="w-full space-y-5">
      <div>
        <h2 className={customer.h2}>{headline}</h2>
        {status === "retrying" && (
          <p className={`${customer.muted} mt-2`}>
            A temporary issue occurred. We are trying again automatically.
          </p>
        )}
        {status === "failed" && (
          <p className={`${customer.muted} mt-2`}>
            Your payment was not charged again. Contact support if you need help.
          </p>
        )}
      </div>

      <ol className="space-y-3">
        {CUSTOMER_STATUS_STEPS.map((step, index) => {
          const isActive = activeIndex === index;
          const isComplete =
            activeIndex > index ||
            (status === "completed" && step.id === "complete");
          const isPending =
            activeIndex >= 0 ? index > activeIndex : status === "pending_payment";

          let state: "complete" | "active" | "inactive" | "muted" = "inactive";
          if (status === "pending_payment" && step.id !== "payment") {
            state = "muted";
          } else if (isComplete) {
            state = "complete";
          } else if (isActive) {
            state = "active";
          } else if (isPending) {
            state = "muted";
          }

          const stepNum = String(index + 1).padStart(2, "0");

          return (
            <li
              key={step.id}
              className={`flex items-center gap-4 rounded-2xl p-4 transition-shadow ${
                state === "active"
                  ? "bg-white shadow-[0_8px_30px_rgba(109,40,217,0.12)] ring-2 ring-[#7c3aed]/40"
                  : state === "complete"
                    ? "bg-white shadow-[0_8px_30px_rgba(109,40,217,0.06)]"
                    : "bg-white/70 opacity-70"
              }`}
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold ${
                  state === "complete"
                    ? "border-[#7c3aed] bg-[#7c3aed] text-white"
                    : state === "active"
                      ? "border-[#7c3aed] text-[#6d28d9]"
                      : "border-[#e2e8f0] text-[#94a3b8]"
                }`}
                aria-hidden
              >
                {state === "complete" ? "✓" : stepNum}
              </span>
              <span className="text-sm font-semibold text-[#1e1b4b]">{step.label}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}