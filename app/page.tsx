import Image from "next/image";

import { HowItWorksSteps } from "@/app/components/how-it-works-steps";
import { IntakeForm } from "@/app/components/intake-form";
import { getPaymentsProvider } from "@/src/lib/payments/config";
import { brand } from "@/src/lib/brand/styles";

export const instant = false;

type PageProps = {
  searchParams: Promise<{ cancelled?: string }>;
};

export default async function Home({ searchParams }: PageProps) {
  const params = await searchParams;
  const devCheckout = getPaymentsProvider() === "none";
  const checkoutCancelled = params.cancelled === "1";

  return (
    <div className="mx-auto flex min-h-full w-full max-w-xl flex-col gap-12 px-6 py-14 sm:py-16">
      <header className="space-y-5">
        <p className={brand.eyebrow}>AI visibility auditor</p>
        <h1 className={brand.display}>
          Measure how AI search sees your business
        </h1>
        <p className={brand.body}>
          Submit your website and location. We analyse your site and test
          realistic customer questions across major AI providers, then deliver a
          visibility score and PDF report.
        </p>
        <div className="overflow-hidden rounded-2xl border border-paper-line shadow-sm">
          <Image
            src="/brand/hero.svg"
            alt=""
            width={800}
            height={450}
            className="h-auto w-full"
            priority
            unoptimized
          />
        </div>
        {devCheckout ? (
          <p className={brand.noticeAccent}>
            Local dev mode: no Stripe charge. After submit, use{" "}
            <strong>Start report (dev)</strong> on your private status page.
          </p>
        ) : (
          <p className="text-sm text-ink-muted">
            After secure payment you can close the browser — we email you when
            your report is ready (when email is configured).
          </p>
        )}
      </header>

      <HowItWorksSteps />

      {checkoutCancelled && (
        <p className={brand.notice} role="status">
          Checkout was cancelled — no charge was made. You can submit again when
          you are ready.
        </p>
      )}

      <section className={brand.card} aria-labelledby="intake-heading">
        <h2
          id="intake-heading"
          className="font-display mb-6 text-xl font-semibold text-ink"
        >
          Start your report
        </h2>
        <IntakeForm />
      </section>
    </div>
  );
}