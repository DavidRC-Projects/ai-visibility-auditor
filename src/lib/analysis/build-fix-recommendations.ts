import type {
  FixRecommendation,
  OpportunityBand,
  OpportunityFinding,
} from "./opportunities-types";

export type FixPlanContext = {
  businessName: string;
  industry: string;
  location: string;
  serviceFocus?: string | null;
};

function bandImpact(band: OpportunityBand): "high" | "medium" | "low" {
  if (band === "missing") return "high";
  if (band === "weak_visibility") return "high";
  return "medium";
}

function serviceTopic(question: string, ctx: FixPlanContext): string {
  if (ctx.serviceFocus?.trim()) {
    return ctx.serviceFocus.split(/[,;/]/)[0]?.trim() ?? ctx.industry;
  }
  const q = question.toLowerCase();
  if (/emergency|24|urgent/i.test(q)) {
    return `emergency ${ctx.industry.toLowerCase()}`;
  }
  return ctx.industry.toLowerCase();
}

export function buildFixRecommendations(
  opportunities: OpportunityFinding[],
  ctx: FixPlanContext,
): FixRecommendation[] {
  return opportunities.map((opp, index) => {
    const topic = serviceTopic(opp.questionText, ctx);
    const impact = bandImpact(opp.band);
    const pageTitle = pageTitleFor(opp, ctx, topic);
    const h1 = h1For(opp, ctx, topic);

    const competitorNote =
      opp.competitorAnswerCount > 0
        ? `Competitors appeared in ${opp.competitorAnswerCount} of ${opp.totalAnswers} provider answers tested for this question, while ${ctx.businessName} appeared in ${opp.businessMentions}.`
        : `Your business had limited visibility across ${opp.totalAnswers} provider answers tested for this question.`;

    return {
      opportunityId: opp.id,
      questionText: opp.questionText,
      priority: index + 1,
      impact,
      effort: opp.band === "missing" ? "medium" : "low",
      title: pageTitle,
      rationale: `${competitorNote} This is based on our tested query: “${opp.questionText}”.`,
      suggestedPage: {
        title: pageTitle,
        h1,
        sections: [
          "Services offered and who you help",
          `Areas you cover (${ctx.location})`,
          "Why customers choose you (credentials, reviews, guarantees)",
          "Pricing approach or example jobs",
          "How to book or request a quote",
          "Frequently asked questions",
        ],
      },
      faqs: faqsFor(opp, ctx, topic),
      structuredData: [
        "LocalBusiness or ProfessionalService schema with name, address, telephone, areaServed",
        "Service schema for the specific offering described on the page",
        "FAQPage schema matching the on-page FAQ section",
      ],
      successMeasurement:
        "Retest the same customer question across ChatGPT, Gemini, and Perplexity and compare mention rates for your business versus competitors.",
    };
  });
}

function pageTitleFor(
  opp: OpportunityFinding,
  ctx: FixPlanContext,
  topic: string,
): string {
  if (opp.band === "missing" && /emergency|24|urgent/i.test(opp.questionText)) {
    return `Create a dedicated emergency ${ctx.industry.toLowerCase()} page`;
  }
  if (opp.category === "transactional") {
    return `Improve booking and conversion content for ${topic}`;
  }
  return `Create or strengthen a ${topic} service page`;
}

function h1For(opp: OpportunityFinding, ctx: FixPlanContext, topic: string): string {
  if (/emergency|24|urgent/i.test(opp.questionText)) {
    return `Emergency ${ctx.industry} in ${ctx.location}`;
  }
  return `${topic.charAt(0).toUpperCase()}${topic.slice(1)} — ${ctx.location}`;
}

function faqsFor(
  opp: OpportunityFinding,
  ctx: FixPlanContext,
  topic: string,
): { question: string; answer: string }[] {
  return [
    {
      question: opp.questionText,
      answer: `${ctx.businessName} provides ${topic} across ${ctx.location}. Summarise response times, coverage, pricing approach, and how to contact you — in plain language customers use when asking AI assistants.`,
    },
    {
      question: `Do you cover ${ctx.location}?`,
      answer: `List the towns or postcodes you serve around ${ctx.location} so AI systems can match local queries to your business.`,
    },
    {
      question: `Why choose ${ctx.businessName} for ${topic}?`,
      answer:
        "Add specific proof points: years in business, accreditations, typical job types, and what makes your service reliable.",
    },
  ];
}