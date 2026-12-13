import "server-only";

import { sendTransactionalEmail, statusPageUrl } from "./resend";

export async function sendIntakeLinkEmail(options: {
  reportId: string;
  to: string;
  accessToken: string;
  businessName: string;
  stripeCheckoutRequired: boolean;
  checkoutUrl?: string;
}): Promise<void> {
  const statusUrl = statusPageUrl(options.accessToken);

  const intro = options.stripeCheckoutRequired
    ? `Thanks for starting your AI visibility report for ${options.businessName}.

Complete secure payment to begin analysis. Your private status page (bookmark it):`
    : `Thanks for starting your AI visibility report for ${options.businessName}.

Open your private status page and use Start report (dev) to begin without payment:`;

  const paymentLine =
    options.stripeCheckoutRequired && options.checkoutUrl
      ? `\nPay now:\n${options.checkoutUrl}\n`
      : "";

  const text = `${intro}
${statusUrl}
${paymentLine}
Keep this link private — anyone with it can view your report status.`;

  await sendTransactionalEmail({
    reportId: options.reportId,
    to: options.to,
    subject: `Your AI visibility report — ${options.businessName}`,
    text,
  });
}