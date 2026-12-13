import type { SearchQueryCategory } from "@/src/lib/research/question-set";

export function customerIntentLabel(category: SearchQueryCategory): string {
  switch (category) {
    case "discovery":
      return "Discovering providers";
    case "recommendation":
      return "Seeking a recommendation";
    case "service":
      return "Specific service need";
    case "location":
      return "Local provider search";
    case "comparison":
      return "Comparison shopping";
    case "transactional":
      return "Ready to book or hire";
    default:
      return "General research";
  }
}