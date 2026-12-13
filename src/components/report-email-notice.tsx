import { isResendConfigured } from "@/src/lib/email/resend";
import { customer } from "@/src/lib/brand/customer-theme";

export function ReportEmailNotice({
  customerEmail,
  statusEmailError,
}: {
  customerEmail: string;
  statusEmailError: string | null;
}) {
  if (statusEmailError && isResendConfigured()) {
    return (
      <p className={customer.cardSoft}>
        Optional status email failed ({statusEmailError}). Use this page, My reports, or download
        the PDF when ready.
      </p>
    );
  }

  if (isResendConfigured()) {
    return (
      <p className={customer.muted}>
        We may send optional progress email to {customerEmail}. Your PDF and this page are the
        source of truth.
      </p>
    );
  }

  return (
    <p className={customer.muted}>
      Signed in as {customerEmail}. No email is sent — use My reports or download the PDF when your
      report is ready.
    </p>
  );
}