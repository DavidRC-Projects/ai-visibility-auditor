import { devSkipPaymentAction } from "@/app/actions/dev-skip-payment";

export function DevSkipPaymentButton({ accessToken }: { accessToken: string }) {
  return (
    <form
      action={devSkipPaymentAction.bind(null, accessToken)}
      className="rounded-xl border border-sky-200 bg-sky-50 p-4 dark:border-sky-900 dark:bg-sky-950/40"
    >
      <p className="text-sm text-sky-950 dark:text-sky-100">
        Local development: Stripe is not configured. Use the button below to
        simulate a successful payment and start the report pipeline.
      </p>
      <button
        type="submit"
        className="mt-3 inline-flex h-11 items-center justify-center rounded-full bg-sky-700 px-6 text-sm font-medium text-white hover:bg-sky-800"
      >
        Start report (dev — no payment)
      </button>
    </form>
  );
}