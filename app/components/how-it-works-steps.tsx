import Image from "next/image";

const STEPS = [
  {
    n: "01",
    title: "Submit your details",
    body: "Tell us your business name, website, industry, and location so we know what to test.",
    image: "/brand/step-details.svg",
  },
  {
    n: "02",
    title: "We analyse your visibility",
    body: "We crawl your site and run realistic customer questions across major AI providers.",
    image: "/brand/step-analyse.svg",
  },
  {
    n: "03",
    title: "Get your score and PDF",
    body: "See a clear visibility score, evidence, and a report you can download and share.",
    image: "/brand/step-report.svg",
  },
] as const;

export function HowItWorksSteps() {
  return (
    <section className="space-y-8" aria-labelledby="how-it-works">
      <h2 id="how-it-works" className="font-display text-xl font-semibold text-ink">
        How it works
      </h2>
      <ol className="flex flex-col gap-8">
        {STEPS.map((step) => (
          <li key={step.n} className="flex gap-5">
            <Image
              src={step.image}
              alt=""
              width={80}
              height={80}
              className="h-20 w-20 shrink-0 rounded-2xl"
              unoptimized
            />
            <div className="space-y-1.5 pt-1">
              <p className="text-xs font-medium uppercase tracking-[0.15em] text-accent">
                {step.n}
              </p>
              <h3 className="font-display text-lg font-semibold text-ink">
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed text-ink-muted">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}