import {
  ProviderPermanentError,
  ProviderRetryableError,
  type NormalizedCitation,
  type ResearchProvider,
  type ResearchProviderInput,
  type ProviderResult,
} from "./types";

export function createPerplexityProvider(): ResearchProvider {
  return {
    name: "perplexity",
    isConfigured: () => Boolean(process.env.PERPLEXITY_API_KEY?.trim()),
    async runQuery(input: ResearchProviderInput): Promise<ProviderResult> {
      const apiKey = process.env.PERPLEXITY_API_KEY?.trim();
      if (!apiKey) {
        throw new ProviderPermanentError("PERPLEXITY_API_KEY is not configured");
      }

      const model =
        process.env.PERPLEXITY_RESEARCH_MODEL?.trim() || "sonar";

      const locationHint = input.location
        ? ` Prioritize information relevant to ${input.location}.`
        : "";

      const response = await fetch("https://api.perplexity.ai/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "user",
              content: `${input.query}${locationHint}`,
            },
          ],
        }),
      });

      if (response.status === 429 || response.status >= 500) {
        throw new ProviderRetryableError(`Perplexity HTTP ${response.status}`);
      }

      const payload = (await response.json()) as Record<string, unknown>;
      if (!response.ok) {
        throw new ProviderPermanentError(
          `Perplexity error: ${JSON.stringify(payload)}`,
        );
      }

      const choice = (payload.choices as unknown[])?.[0] as
        | { message?: { content?: string } }
        | undefined;
      const answerText = choice?.message?.content ?? "";
      const citations = parsePerplexityCitations(payload);

      const usageRaw = payload.usage as
        | { prompt_tokens?: number; completion_tokens?: number }
        | undefined;

      return {
        answerText: answerText || "(No text in Perplexity response)",
        raw: payload,
        citations,
        model,
        groundingEnabled: true,
        apiConfig: { endpoint: "chat/completions" },
        usage: {
          inputTokens: usageRaw?.prompt_tokens,
          outputTokens: usageRaw?.completion_tokens,
        },
      };
    },
  };
}

function parsePerplexityCitations(payload: Record<string, unknown>): NormalizedCitation[] {
  const citations: NormalizedCitation[] = [];
  const rawCitations = payload.citations;
  if (Array.isArray(rawCitations)) {
    for (const c of rawCitations) {
      if (typeof c === "string") {
        citations.push({ url: c, title: null, excerpt: null, raw: c });
      }
    }
  }

  const choice = (payload.choices as unknown[])?.[0] as
    | { message?: { citations?: string[] } }
    | undefined;
  const messageCitations = choice?.message?.citations;
  if (Array.isArray(messageCitations)) {
    for (const url of messageCitations) {
      if (typeof url === "string") {
        citations.push({ url, title: null, excerpt: null, raw: url });
      }
    }
  }

  const seen = new Set<string>();
  return citations.filter((c) => {
    if (!c.url || seen.has(c.url)) return false;
    seen.add(c.url);
    return true;
  });
}