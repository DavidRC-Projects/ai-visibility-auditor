import type {
  FixRecommendation,
  OpportunityFinding,
} from "@/src/lib/analysis/opportunities-types";
import type { SampleReportDemo } from "./transparency";

export const SAMPLE_BUSINESS_NAME = "Northline Plumbing";

export const sampleOpportunities: OpportunityFinding[] = [
  {
    id: "demo-missing-emergency",
    searchQueryId: "q1",
    questionText: "Emergency plumber in Manchester",
    category: "transactional",
    customerIntentLabel: "Urgent same-day plumber",
    band: "missing",
    businessMentions: 0,
    totalAnswers: 2,
    competitorAnswerCount: 2,
    providersRecommendingCompetitors: [
      { provider: "openai", competitors: ["SwiftFix Plumbing", "Manchester 24/7 Drain Co"] },
      { provider: "gemini", competitors: ["SwiftFix Plumbing"] },
    ],
    evidence: [
      {
        provider: "openai",
        excerpt:
          "For urgent leaks in Manchester, homeowners often contact SwiftFix Plumbing or Manchester 24/7 Drain Co for same-day callouts.",
        businessMentioned: false,
        competitorsMentioned: ["SwiftFix Plumbing", "Manchester 24/7 Drain Co"],
        citations: [
          {
            title: "SwiftFix Plumbing",
            url: "https://example.com/swiftfix",
            excerpt: "24/7 emergency plumbers serving Greater Manchester.",
          },
        ],
      },
      {
        provider: "gemini",
        excerpt:
          "Consider SwiftFix Plumbing for emergency callouts in Manchester city centre and surrounding postcodes.",
        businessMentioned: false,
        competitorsMentioned: ["SwiftFix Plumbing"],
        citations: [],
      },
    ],
  },
  {
    id: "demo-weak-boiler",
    searchQueryId: "q2",
    questionText: "Boiler repair near Manchester",
    category: "service",
    customerIntentLabel: "Repair vs replace decision",
    band: "weak_visibility",
    businessMentions: 1,
    totalAnswers: 2,
    competitorAnswerCount: 2,
    providersRecommendingCompetitors: [
      { provider: "openai", competitors: ["HeatPro Services"] },
      { provider: "gemini", competitors: ["HeatPro Services", "BoilerCare NW"] },
    ],
    evidence: [
      {
        provider: "openai",
        excerpt:
          "Northline Plumbing can service combi boilers; HeatPro Services is often mentioned for manufacturer-certified repairs.",
        businessMentioned: true,
        competitorsMentioned: ["HeatPro Services"],
        citations: [],
      },
      {
        provider: "gemini",
        excerpt:
          "Compare quotes from HeatPro Services and BoilerCare NW for Manchester boiler repairs—check Gas Safe registration.",
        businessMentioned: false,
        competitorsMentioned: ["HeatPro Services", "BoilerCare NW"],
        citations: [],
      },
    ],
  },
  {
    id: "demo-opp-drain",
    searchQueryId: "q3",
    questionText: "Blocked drain specialist Manchester",
    category: "service",
    customerIntentLabel: "Specialist drain clearance",
    band: "opportunity",
    businessMentions: 1,
    totalAnswers: 2,
    competitorAnswerCount: 1,
    providersRecommendingCompetitors: [{ provider: "gemini", competitors: ["City Drains Ltd"] }],
    evidence: [
      {
        provider: "openai",
        excerpt:
          "Northline Plumbing lists drain jetting on their services page—confirm CCTV survey availability before booking.",
        businessMentioned: true,
        competitorsMentioned: [],
        citations: [],
      },
      {
        provider: "gemini",
        excerpt: "City Drains Ltd specialises in CCTV drain surveys across Manchester.",
        businessMentioned: false,
        competitorsMentioned: ["City Drains Ltd"],
        citations: [],
      },
    ],
  },
];

export const sampleFixRecommendations: FixRecommendation[] = [
  {
    opportunityId: "demo-missing-emergency",
    questionText: "Emergency plumber in Manchester",
    priority: 1,
    impact: "high",
    effort: "medium",
    title: "Emergency plumbing landing page",
    rationale:
      "Providers recommended competitors for urgent queries because no dedicated emergency page with clear hours and response time was evident in the crawl.",
    suggestedPage: {
      title: "24/7 Emergency Plumber Manchester | Northline Plumbing",
      h1: "Emergency plumber in Manchester — call now",
      sections: [
        "Above-the-fold phone CTA and response-time promise",
        "Service area map for Greater Manchester",
        "Proof: Gas Safe ID, insurance, recent emergency jobs",
      ],
    },
    faqs: [
      {
        question: "How fast can you attend an emergency leak?",
        answer: "Typical attendance within 60–90 minutes across Manchester postcodes M1–M20.",
      },
    ],
    structuredData: ["LocalBusiness", "EmergencyService"],
    successMeasurement: "Retest the emergency query after publish; aim for mentions in both provider answers.",
  },
  {
    opportunityId: "demo-weak-boiler",
    questionText: "Boiler repair near Manchester",
    priority: 2,
    impact: "medium",
    effort: "low",
    title: "Boiler repair proof block",
    rationale:
      "One provider mentioned Northline but paired competitors with stronger certification cues—surface Gas Safe and manufacturer badges prominently.",
    suggestedPage: {
      title: "Boiler Repair Manchester | Northline Plumbing",
      h1: "Boiler repair near Manchester",
      sections: ["Certification strip", "Brands serviced", "Transparent pricing bands"],
    },
    faqs: [
      {
        question: "Do you repair all boiler brands?",
        answer: "We service major combi and system brands; confirm model before booking.",
      },
    ],
    structuredData: ["Service"],
    successMeasurement: "Check weak_visibility band moves to opportunity or absent on retest.",
  },
];

export const sampleReportDemo: SampleReportDemo = {
  businessName: SAMPLE_BUSINESS_NAME,
  visibilityScore: 58,
  opportunities: sampleOpportunities,
  fixRecommendations: sampleFixRecommendations,
};