import { customer } from "@/src/lib/brand/customer-theme";

export function ReportMeasurementDisclaimer() {
  return (
    <p className={`${customer.cardSoft} text-sm`}>
      Findings come from the customer questions and AI providers we tested for this
      report (ChatGPT, Gemini, and Perplexity). They indicate where visibility gaps
      showed up in those tests—not verified lost sales or guaranteed ranking
      improvements.
    </p>
  );
}