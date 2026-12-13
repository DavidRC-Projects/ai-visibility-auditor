"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { retryReportAction } from "@/app/actions/retry-report";

export function DevRetryReportButton({ accessToken }: { accessToken: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-900 dark:bg-rose-950/40">
      <p className="text-sm text-rose-950 dark:text-rose-100">
        This report did not complete. In dev you can queue it again without
        paying.
      </p>
      {error && (
        <p className="mt-2 text-sm text-rose-700 dark:text-rose-300" role="alert">
          {error}
        </p>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const result = await retryReportAction(accessToken);
            if (!result.ok) {
              setError(result.message);
              return;
            }
            router.refresh();
          });
        }}
        className="mt-3 inline-flex h-11 items-center justify-center rounded-full bg-rose-900 px-6 text-sm font-medium text-white hover:bg-rose-800 disabled:opacity-60 dark:bg-rose-100 dark:text-rose-950"
      >
        {pending ? "Queuing…" : "Retry report (dev)"}
      </button>
    </div>
  );
}