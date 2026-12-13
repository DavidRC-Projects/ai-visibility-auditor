import "server-only";

import { sendTransactionalEmail, statusPageUrl } from "./resend";

export async function sendReportStatusEmail(options: {
  reportId: string;
  to: string;
  accessToken: string;
  businessName: string;
}): Promise<void> {
  const statusUrl = statusPageUrl(options.accessToken);

  await sendTransactionalEmail({
    reportId: options.reportId,
    to: options.to,
    subject: `Payment received — ${options.businessName} visibility report`,
    text: `Thank you for your purchase.

Track your report progress here (keep this link private):
${statusUrl}

We will email you again when your PDF is ready.`,
  });
}