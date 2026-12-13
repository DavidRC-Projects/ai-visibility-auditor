import "server-only";

import { pdfDownloadUrl, sendTransactionalEmail, statusPageUrl } from "./resend";

export async function sendReportReadyEmail(options: {
  reportId: string;
  to: string;
  accessToken: string;
  businessName: string;
}): Promise<void> {
  const statusUrl = statusPageUrl(options.accessToken);
  const pdfUrl = pdfDownloadUrl(options.accessToken);

  await sendTransactionalEmail({
    reportId: options.reportId,
    to: options.to,
    subject: `Your AI visibility report is ready — ${options.businessName}`,
    text: `Your AI search visibility report for ${options.businessName} is complete.

View results and download your PDF:
${statusUrl}

Direct PDF link (keep private):
${pdfUrl}`,
  });
}