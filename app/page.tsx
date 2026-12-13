import { IntakeForm } from "@/app/components/intake-form";
import { getPaymentsProvider } from "@/src/lib/payments/config";

export const instant = false;

type PageProps = {
  searchParams: Promise<{ cancelled?: string }>;
};

export default async function Home({ searchParams }: PageProps) {
  const params = await searchParams;
  const devCheckout = getPaymentsProvider() === "none";
  const checkoutCancelled = params.cancelled === "1";

  return (
    <div className="mx-auto flex min-h-full w-full max-w-lg flex-col gap-10 px-6 py-16">
      <header className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          AI visibility auditor
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Measure your business across search-grounded AI tests
        </h1>
        <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          Submit your website and location. We analyse your site and test
          realistic customer questions across major AI providers, then deliver a
          visibility score and PDF report.
        </p>
        {devCheckout ? (
          <p className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-950 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-100">
            Local dev mode: no Stripe charge. After submit, use{" "}
            <strong>Start report (dev)</strong> on your private status page.
          </p>
        ) : (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            After secure payment you can close the browser — we email you when
            your report is ready (when email is configured).
          </p>
        )}
      </header>

      {checkoutCancelled && (
        <p
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-300"
          role="status"
        >
          Checkout was cancelled — no charge was made. You can submit again when
          you are ready.
        </p>
      )}

      <IntakeForm />
    </div>
  );
}