"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { retryReportAction } from "@/app/actions/retry-report";
import { AppButton } from "@/src/components/brand/app-button";
import { customer } from "@/src/lib/brand/customer-theme";

export function DevRetryReportButton({ accessToken }: { accessToken: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className={customer.cardError}>
      <p className="text-sm">
        This report did not complete. In dev you can queue it again without
        paying.
      </p>
      {error && (
        <p className="mt-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      <AppButton
        type="button"
        disabled={pending}
        size="md"
        className="mt-3"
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
      >
        {pending ? "Queuing…" : "Retry report (dev)"}
      </AppButton>
    </div>
  );
}