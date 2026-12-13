import Link from "next/link";

import { AppButtonLink } from "@/src/components/brand/app-button";
import { customer } from "@/src/lib/brand/customer-theme";
import type { FixRecommendation } from "@/src/lib/analysis/opportunities-types";

export function ReportFixPlanPanel({
  fixRecommendations,
}: {
  fixRecommendations: FixRecommendation[];
}) {
  if (fixRecommendations.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4">
      <div>
        <p className={customer.eyebrow}>AI visibility fix plan</p>
        <h2 className={`${customer.h2} mt-2`}>What to do next</h2>
        <p className={`${customer.muted} mt-2`}>
          Evidence-backed actions you can implement on your website. Retest the same
          questions in about 30 days to see whether visibility changes.
        </p>
      </div>

      <ol className="space-y-4">
        {fixRecommendations.map((fix) => (
          <li key={fix.opportunityId} className={customer.card}>
            <p className="text-xs font-bold uppercase tracking-wide text-[#6d28d9]">
              Priority {fix.priority}
              <span className="ml-2 font-normal text-[#64748b]">
                · {fix.impact} impact · {fix.effort} effort
              </span>
            </p>
            <h3 className="mt-2 text-lg font-bold text-[#1e1b4b]">{fix.title}</h3>
            <p className={`${customer.muted} mt-2`}>{fix.rationale}</p>

            <div className="mt-4 space-y-3 text-sm text-[#334155]">
              <div>
                <p className="font-semibold text-[#1e1b4b]">Suggested page</p>
                <p className="mt-1">
                  <span className="text-[#64748b]">Title:</span> {fix.suggestedPage.title}
                </p>
                <p>
                  <span className="text-[#64748b]">H1:</span> {fix.suggestedPage.h1}
                </p>
                <ul className="mt-2 list-inside list-disc text-[#64748b]">
                  {fix.suggestedPage.sections.map((section) => (
                    <li key={section}>{section}</li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-semibold text-[#1e1b4b]">Ready-to-use FAQ ideas</p>
                <ul className="mt-2 space-y-2">
                  {fix.faqs.map((faq) => (
                    <li key={faq.question} className="rounded-lg bg-[#f8fafc] p-3">
                      <p className="font-medium text-[#1e1b4b]">{faq.question}</p>
                      <p className="mt-1 text-[#64748b]">{faq.answer}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-semibold text-[#1e1b4b]">Structured data</p>
                <ul className="mt-1 list-inside list-disc text-[#64748b]">
                  {fix.structuredData.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <p className="text-[#64748b]">
                <span className="font-semibold text-[#1e1b4b]">Success measurement:</span>{" "}
                {fix.successMeasurement}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div className={`${customer.cardSoft} space-y-3`}>
        <p className="font-semibold text-[#1e1b4b]">Want hands-on help?</p>
        <p className={`${customer.muted} text-sm`}>
          The <strong>AI Visibility Improvement Plan</strong> (£149–£299, coming soon)
          includes a full review, implementation guidance, and richer page copy.{" "}
          <strong>AI Visibility Monitoring</strong> (£29.99/month, coming soon) will
          retest monthly and track competitor movement.
        </p>
        <div className="flex flex-wrap gap-3">
          <AppButtonLink href="/#intake" size="sm" variant="secondary">
            Run another report in 30 days
          </AppButtonLink>
          <Link href="mailto:hello@example.com?subject=AI%20Visibility%20Improvement%20Plan" className={customer.link}>
            Join Improvement Plan waitlist
          </Link>
        </div>
      </div>
    </section>
  );
}