import { isResendConfigured } from "@/src/lib/email/resend";
import { customer } from "@/src/lib/brand/customer-theme";

export function ReportEmailNotice({
  customerEmail,
  statusEmailError,
}: {
  customerEmail: string;
  statusEmailError: string | null;
}) {
  if (statusEmailError) {
    return (
      <p className={customer.cardSoft}>
        We could not email you ({statusEmailError}). This page is your private
        link — bookmark it.
      </p>
    );
  }

  if (!isResendConfigured()) {
    return (
      <p className={customer.muted}>
        Email is not configured — bookmark this page; we will not send messages
        to {customerEmail}.
      </p>
    );
  }

  return (
    <p className="text-sm text-ink-muted">
      We sent updates to <span className="font-semibold text-[#1e1b4b]">{customerEmail}</span>.
      Bookmark this page as well.
    </p>
  );
}