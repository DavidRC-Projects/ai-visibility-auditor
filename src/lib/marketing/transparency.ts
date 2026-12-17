import type {
  FixRecommendation,
  OpportunityFinding,
} from "@/src/lib/analysis/opportunities-types";
import { FREE_SCAN_TTL_DAYS } from "@/src/lib/free-scan/constants";
import { FREE_SCAN_RATE_LIMITS } from "@/src/lib/free-scan/rate-limit";
import { REPORT_PRICE_PENCE } from "@/src/lib/payments/constants";
import {
  customerFacingProviderList,
  FUTURE_MEASUREMENT_NOTE,
  METHODOLOGY_VERSION,
  PROVIDER_METHODOLOGY,
  type SupportedProviderId,
} from "@/src/lib/research/methodology";
import { REPORT_RETENTION_DAYS } from "@/src/lib/reports/retention";

export const REPORT_PRICE_DISPLAY = `£${(REPORT_PRICE_PENCE / 100).toFixed(2)}`;

/** Substrings that must appear somewhere in exported marketing copy (see tests). */
export const REQUIRED_DISCLAIMER_PHRASES = [
  "point-in-time",
  "not guaranteed",
  "Google AI Overviews",
  "traditional organic rankings",
  String(REPORT_RETENTION_DAYS),
  REPORT_PRICE_DISPLAY,
  String(FREE_SCAN_TTL_DAYS),
] as const;

export function allTransparencyCopyText(): string {
  return [
    aboutCopy.headline,
    aboutCopy.lead,
    ...aboutCopy.audience,
    ...auditPipelineSteps.map((s) => `${s.title} ${s.body}`),
    `${deliverables.freeScan.price} ${deliverables.paidReport.price}`,
    ...deliverables.freeScan.items,
    ...deliverables.paidReport.items,
    methodologyIntro,
    ...methodologyProviders.map((p) => `${p.measures} ${p.doesNotMeasure}`),
    limitationsCopy.headline,
    limitationsCopy.lead,
    limitationsCopy.rules.join(" "),
    ...privacyFaqs.flatMap((f) => [f.question, f.answer]),
    FUTURE_MEASUREMENT_NOTE,
  ].join(" ");
}

export const aboutCopy = {
  label: "About",
  headline: "Generative Engine Optimisation, explained in plain English",
  lead:
    "When someone asks an AI assistant for a plumber, accountant, or dentist nearby, the answer depends on what those tools can find and trust about your business. GEO is about showing up in those answers. It is not the same as old school ranking hacks.",
  audience: [
    "Made for local and service businesses who do not have time to decode ChatGPT and Gemini on their own.",
    "We run the same kinds of questions a customer would ask, then turn what we learn into fixes you can put on your website.",
  ],
} as const;

export type AuditPipelineStep = {
  id: string;
  title: string;
  body: string;
  free: boolean;
  paid: boolean;
};

export const auditPipelineSteps: AuditPipelineStep[] = [
  {
    id: "crawl",
    title: "Scout your public site",
    body: "We crawl a bounded set of public pages on the URL you provide to learn services, location cues, and trust signals—never a full private app audit.",
    free: true,
    paid: true,
  },
  {
    id: "questions",
    title: "Craft customer-style questions",
    body: "We generate realistic searches people ask when they need your trade—emergency calls, comparisons, “near me” intent, and more.",
    free: true,
    paid: true,
  },
  {
    id: "providers",
    title: "Ask the AI providers",
    body: `Each question goes to ${customerFacingProviderList()} in parallel. In production we use live API responses; demo environments may use simulated answers.`,
    free: true,
    paid: true,
  },
  {
    id: "free-lite",
    title: "Free scan: quick teaser",
    body: `Two sample questions and a lite crawl, emailed link valid for ${FREE_SCAN_TTL_DAYS} days—enough to see if a deeper pass is worth it.`,
    free: true,
    paid: false,
  },
  {
    id: "opportunities",
    title: "Find competitor gaps",
    body: "Ten questions on the paid report. We score where competitors appear in provider answers and you do not.",
    free: false,
    paid: true,
  },
  {
    id: "fixplan",
    title: "Ship a fix plan",
    body: "Prioritised page outlines, FAQs, and structured-data hints tied to missed queries—not generic SEO fluff.",
    free: false,
    paid: true,
  },
];

export const deliverables = {
  freeScan: {
    title: "Free scan",
    price: "£0",
    items: [
      "Email required; no account to start",
      `Lite public-site crawl plus 2 sample API questions`,
      `Private results link (about ${FREE_SCAN_TTL_DAYS} days)`,
      `Fair-use limits: up to ${FREE_SCAN_RATE_LIMITS.maxPerEmailPer24h} scans per email and ${FREE_SCAN_RATE_LIMITS.maxPerIpPer24h} per IP per 24 hours`,
      "Upgrade path into the full report when you are ready",
    ],
  },
  paidReport: {
    title: "Full visibility report",
    price: REPORT_PRICE_DISPLAY,
    items: [
      "10 customer-style questions across OpenAI and Gemini API tests",
      "Competitor opportunity bands with expandable evidence excerpts",
      "Prioritised AI visibility fix plan tied to missed queries",
      `Downloadable PDF and web report while active (${REPORT_RETENTION_DAYS} days)`,
      "Optional sign-in to track reports in My reports after Stripe checkout",
    ],
  },
} as const;

export const methodologyIntro = `Methodology version ${METHODOLOGY_VERSION}. We test how provider APIs answer your questions today—not every surface end users might see.`;

export const methodologyProviders: {
  id: SupportedProviderId;
  label: string;
  measures: string;
  doesNotMeasure: string;
}[] = [
  {
    id: "openai",
    label: "OpenAI (ChatGPT API)",
    measures: PROVIDER_METHODOLOGY.openai.measures,
    doesNotMeasure: PROVIDER_METHODOLOGY.openai.doesNotMeasure,
  },
  {
    id: "gemini",
    label: "Google Gemini API",
    measures: PROVIDER_METHODOLOGY.gemini.measures,
    doesNotMeasure: PROVIDER_METHODOLOGY.gemini.doesNotMeasure,
  },
];

export const limitationsCopy = {
  label: "Boss fight rules",
  headline: "Snapshots — not guaranteed rankings",
  lead: "Treat every finding as a point-in-time photograph of how provider APIs answered on the day we ran the test.",
  rules: [
    "Answers can change tomorrow when models, grounding, or the web shift—retest after you ship fixes.",
    "We do not promise more phone calls, revenue, or placement in Google Search or AI Overviews.",
    `Paid reports are kept for ${REPORT_RETENTION_DAYS} days; free scan links expire after about ${FREE_SCAN_TTL_DAYS} days.`,
    FUTURE_MEASUREMENT_NOTE,
  ],
} as const;

export type PrivacyFaq = { id: string; question: string; answer: string };

export const privacyFaqs: PrivacyFaq[] = [
  {
    id: "what-collect",
    question: "What do you store when I run a scan or buy a report?",
    answer:
      "Business name, website URL, industry, location, service focus, and email. We store hashed access tokens—not the raw link tokens—in our database so only you can open your results while they are active.",
  },
  {
    id: "crawl",
    question: "What happens to my website content?",
    answer:
      "We fetch a limited set of public HTML pages from the URL you submit to inform questions and fixes. We do not attempt to log into admin areas or crawl beyond normal public discovery limits.",
  },
  {
    id: "payment",
    question: "How do payments work?",
    answer:
      "Paid reports checkout through Stripe. We do not store card numbers on our servers. Optional delivery email uses Resend when configured in our environment.",
  },
  {
    id: "retention",
    question: "How long do you keep results?",
    answer: `Free scan pages expire after about ${FREE_SCAN_TTL_DAYS} days. Paid reports and PDFs remain available for ${REPORT_RETENTION_DAYS} days from purchase, then are removed from active access.`,
  },
  {
    id: "resale",
    question: "Do you sell my data?",
    answer:
      "No. We use your details to run the audit, deliver your report, enforce fair-use rate limits, and support you if something breaks—we do not sell contact lists to third parties.",
  },
  {
    id: "ip",
    question: "Why do you hash my IP?",
    answer:
      "We store a one-way hash of your IP with free scans to throttle abuse while keeping the raw address out of long-term storage.",
  },
];

export type SampleReportDemo = {
  businessName: string;
  visibilityScore: number;
  opportunities: OpportunityFinding[];
  fixRecommendations: FixRecommendation[];
};