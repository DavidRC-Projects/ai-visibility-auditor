import type {
  ResearchProvider,
  ResearchProviderInput,
  ProviderResult,
} from "./types";

function hashStubSeed(text: string): number {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function createStubProvider(name: "openai" | "gemini" | "perplexity"): ResearchProvider {
  return {
    name,
    isConfigured: () => true,
    async runQuery(input: ResearchProviderInput): Promise<ProviderResult> {
      const location = input.location ? ` near ${input.location}` : "";
      const business = input.businessName?.trim();
      const seed = hashStubSeed(
        `${name}:${input.query}:${business ?? ""}:${input.websiteUrl ?? ""}`,
      );
      const mentionBusiness = business && business.length >= 4 && seed % 100 < 58;
      const competitors = (input.competitorNames ?? []).filter((n) => n.length >= 3);
      const compA = competitors[seed % competitors.length];
      const compB =
        competitors.length > 1
          ? competitors[(seed + 1) % competitors.length]
          : undefined;

      let lead: string;
      if (mentionBusiness) {
        lead = `Top picks${location} include ${business}, along with other established providers.`;
      } else if (compA && compB && compA !== compB && seed % 2 === 0) {
        lead = `For "${input.query}"${location}, customers often hear about ${compA} and ${compB} among other options.`;
      } else if (compA) {
        lead = `For "${input.query}"${location}, ${compA} is frequently mentioned alongside other local providers.`;
      } else {
        lead = `For "${input.query}"${location}, customers often compare several local providers.`;
      }

      const answerText = `[Stub ${name}] ${lead}`;

      const citations =
        mentionBusiness &&
        input.websiteUrl &&
        seed % 100 < 42
          ? [
              {
                url: input.websiteUrl,
                title: business,
                excerpt: "Official business website (simulated citation).",
              },
            ]
          : [];

      return {
        answerText,
        raw: {
          stub: true,
          provider: name,
          query: input.query,
          mentionBusiness,
        },
        citations,
        model: `stub-${name}`,
        groundingEnabled: false,
        apiConfig: { mode: "stub" },
      };
    },
  };
}