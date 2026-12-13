import { devSkipPaymentAction } from "@/app/actions/dev-skip-payment";
import { AppButton } from "@/src/components/brand/app-button";
import { customer } from "@/src/lib/brand/customer-theme";

export function DevSkipPaymentButton({ accessToken }: { accessToken: string }) {
  return (
    <form
      action={devSkipPaymentAction.bind(null, accessToken)}
      className={customer.cardSoft}
    >
      <p className="text-sm text-[#1e1b4b]">
        Local development: Stripe is not configured. Use the button below to
        simulate a successful payment and start the report pipeline.
      </p>
      <AppButton type="submit" size="md" className="mt-3">
        Start report (dev — no payment)
      </AppButton>
    </form>
  );
}