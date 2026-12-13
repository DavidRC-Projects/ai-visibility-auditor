import {
  CUSTOMER_STATUS_STEPS,
  activeCustomerStepIndex,
  customerStatusHeadline,
  type ReportStatus,
} from "@/src/lib/reports/status";

export function ReportStatusTracker({ status }: { status: ReportStatus }) {
  const activeIndex = activeCustomerStepIndex(status);
  const headline = customerStatusHeadline(status);

  return (
    <section className="w-full space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          {headline}
        </h2>
        {status === "retrying" && (
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            A temporary issue occurred. We are trying again automatically.
          </p>
        )}
        {status === "failed" && (
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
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

          return (
            <li
              key={step.id}
              className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${
                state === "active"
                  ? "border-zinc-900 bg-zinc-50 dark:border-zinc-100 dark:bg-zinc-900"
                  : state === "complete"
                    ? "border-zinc-200 dark:border-zinc-800"
                    : "border-zinc-100 opacity-60 dark:border-zinc-900"
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-medium ${
                  state === "complete"
                    ? "bg-emerald-600 text-white"
                    : state === "active"
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                      : "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                }`}
                aria-hidden
              >
                {state === "complete" ? "✓" : index + 1}
              </span>
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}