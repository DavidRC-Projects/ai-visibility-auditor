import { queryContainsBusinessName } from "./business-name-in-query";

export const QUESTION_SET_VERSION = "2026.03.1";

export type SearchQueryCategory =
  | "discovery"
  | "recommendation"
  | "service"
  | "location"
  | "comparison"
  | "transactional";

export type DraftSearchQuery = {
  queryText: string;
  category: SearchQueryCategory;
  isBranded: boolean;
  displayOrder: number;
};

export type QuestionGenerationInput = {
  industry: string;
  location: string;
  serviceFocus?: string | null;
  businessName: string;
  topicHeadings?: string[];
};

function primaryService(input: QuestionGenerationInput): string {
  if (input.serviceFocus?.trim()) {
    const first = input.serviceFocus.split(/[,;/]/)[0]?.trim();
    if (first) return first.toLowerCase();
  }
  return input.industry.trim().toLowerCase();
}

export function generateSearchQuestions(
  input: QuestionGenerationInput,
): DraftSearchQuery[] {
  const industry = input.industry.trim();
  const location = input.location.trim();

  if (!industry || !location) {
    throw new Error("Industry and location are required to generate search questions");
  }

  const service = primaryService(input);

  const drafts: Omit<DraftSearchQuery, "displayOrder">[] = [
    {
      queryText: `Who are the best ${industry} businesses in ${location}?`,
      category: "discovery",
      isBranded: false,
    },
    {
      queryText: `Recommend a reliable ${industry} company in ${location}.`,
      category: "recommendation",
      isBranded: false,
    },
    {
      queryText: `Who can help with ${service} in ${location}?`,
      category: "service",
      isBranded: false,
    },
    {
      queryText: `Which ${industry} providers serve ${location}?`,
      category: "location",
      isBranded: false,
    },
    {
      queryText: `How do local ${industry} companies in ${location} compare?`,
      category: "comparison",
      isBranded: false,
    },
    {
      queryText: `How do I book a ${industry} service in ${location}?`,
      category: "transactional",
      isBranded: false,
    },
    {
      queryText: `Top rated ${industry} services near ${location}.`,
      category: "discovery",
      isBranded: false,
    },
    {
      queryText: `Best options for ${service} in ${location}.`,
      category: "recommendation",
      isBranded: false,
    },
    {
      queryText: `Local ${industry} specialists in ${location}.`,
      category: "location",
      isBranded: false,
    },
    {
      queryText: `What should I look for when choosing a ${industry} company in ${location}?`,
      category: "comparison",
      isBranded: false,
    },
  ];

  const emergency =
    /emergency|urgent|24\/7|same day/i.test(input.serviceFocus ?? "") ||
    /emergency|urgent/i.test((input.topicHeadings ?? []).join(" "));

  if (emergency) {
    drafts[2] = {
      queryText: `Which ${industry} companies offer emergency services in ${location}?`,
      category: "service",
      isBranded: false,
    };
  }

  const uniqueTexts = new Set<string>();
  const filtered = drafts.filter((q) => {
    if (queryContainsBusinessName(q.queryText, input.businessName)) {
      return false;
    }
    const key = q.queryText.toLowerCase();
    if (uniqueTexts.has(key)) {
      return false;
    }
    uniqueTexts.add(key);
    return true;
  });

  if (filtered.length < 10) {
    throw new Error(
      `Question set produced only ${filtered.length} unique queries; expected 10`,
    );
  }

  return filtered.slice(0, 10).map((q, index) => ({
    ...q,
    displayOrder: index + 1,
  }));
}

/** First two high-intent questions for the free scan tier. */
export function generateFreeScanQuestions(
  input: QuestionGenerationInput,
): DraftSearchQuery[] {
  return generateSearchQuestions(input).slice(0, 2);
}