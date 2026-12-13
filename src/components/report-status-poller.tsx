"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import type { ReportStatus } from "@/src/lib/reports/status";

const TERMINAL_STATUSES: readonly ReportStatus[] = [
  "completed",
  "failed",
  "cancelled",
  "refunded",
];

const POLL_MS = 4000;

export function ReportStatusPoller({ status }: { status: ReportStatus }) {
  const router = useRouter();

  useEffect(() => {
    if (TERMINAL_STATUSES.includes(status)) {
      return;
    }

    const id = window.setInterval(() => {
      router.refresh();
    }, POLL_MS);

    return () => window.clearInterval(id);
  }, [status, router]);

  if (TERMINAL_STATUSES.includes(status)) {
    return null;
  }

  return (
    <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
      This page refreshes every few seconds while your report is running.
    </p>
  );
}