import { customer } from "@/src/lib/brand/customer-theme";
import {
  customerFacingProviderList,
  FUTURE_MEASUREMENT_NOTE,
  PROVIDER_METHODOLOGY,
} from "@/src/lib/research/methodology";

export function ReportMeasurementDisclaimer() {
  return (
    <div className={`${customer.cardSoft} space-y-2 text-sm`}>
      <p>
        Findings come from customer-style questions we sent to {customerFacingProviderList()}.
        They show where gaps appeared in those API tests—not verified lost sales, Google
        Search rankings, or guaranteed recommendations.
      </p>
      <p className="text-[#64748b]">
        Gemini: {PROVIDER_METHODOLOGY.gemini.doesNotMeasure} {FUTURE_MEASUREMENT_NOTE}
      </p>
    </div>
  );
}