import { isResendConfigured } from "@/src/lib/email/resend";

export function ReportEmailNotice({
  customerEmail,
  statusEmailError,
}: {
  customerEmail: string;
  statusEmailError: string | null;
}) {
  if (statusEmailError) {
    return (
      <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
        We could not email you ({statusEmailError}). This page is your private
        link — bookmark it.
      </p>
    );
  }

  if (!isResendConfigured()) {
    return (
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Email is not configured — bookmark this page; we will not send messages
        to {customerEmail}.
      </p>
    );
  }

  return (
    <p className="text-sm text-zinc-600 dark:text-zinc-400">
      We sent updates to <span className="font-medium">{customerEmail}</span>.
      Bookmark this page as well.
    </p>
  );
}