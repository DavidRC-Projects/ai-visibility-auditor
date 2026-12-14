import "server-only";

import { answerMentionsBusiness } from "@/src/lib/analysis/answer-mentions-business";
import { crawlWebsiteLite } from "@/src/lib/crawler/crawl-website-lite";
import { executeWithRetry } from "@/src/lib/research/execute-with-retry";
import { generateFreeScanQuestions } from "@/src/lib/research/question-set";
import {
  getRegisteredProviders,
  getResearchExecutionMode,
} from "@/src/lib/research/providers/registry";
import { ProviderPermanentError } from "@/src/lib/research/providers/types";
import { buildFreeScanSummary } from "./build-free-scan-summary";
import { updateFreeScanStatus } from "./queries";

export type FreeScanRunInput = {
  freeScanId: string;
  businessName: string;
  websiteUrl: string;
  industry: string;
  location: string;
  serviceFocus?: string | null;
};

export async function runFreeScanPipeline(input: FreeScanRunInput): Promise<void> {
  await updateFreeScanStatus(input.freeScanId, { status: "running" });

  try {
    const crawl = await crawlWebsiteLite(input.websiteUrl);
    const questions = generateFreeScanQuestions({
      industry: input.industry,
      location: input.location,
      businessName: input.businessName,
      serviceFocus: input.serviceFocus,
      topicHeadings: crawl.topicHeadings,
    });

    const mode = getResearchExecutionMode();
    const providers = getRegisteredProviders();
    const answers: {
      provider: string;
      questionText: string;
      answerText: string;
      businessMentioned: boolean;
    }[] = [];

    for (const question of questions) {
      for (const { name, provider, live } of providers) {
        if (mode === "live" && !live) {
          continue;
        }

        const result = await executeWithRetry(() =>
          provider.runQuery({
            query: question.queryText,
            location: input.location,
            businessName: input.businessName,
            websiteUrl: input.websiteUrl,
          }),
        );

        const businessMentioned = answerMentionsBusiness(
          result.answerText,
          input.businessName,
        );
        answers.push({
          provider: name,
          questionText: question.queryText,
          answerText: result.answerText,
          businessMentioned,
        });
      }
    }

    if (answers.length === 0) {
      throw new ProviderPermanentError(
        "No provider answers were collected. Check API keys or try again later.",
      );
    }

    const results = buildFreeScanSummary({
      researchMode: mode === "live" ? "live" : "stub",
      businessName: input.businessName,
      crawl,
      questionsTested: questions.map((q) => q.queryText),
      answers,
    });

    await updateFreeScanStatus(input.freeScanId, {
      status: "completed",
      results,
      error_message: null,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Free scan failed unexpectedly.";
    await updateFreeScanStatus(input.freeScanId, {
      status: "failed",
      results: null,
      error_message: message,
    });
    throw err;
  }
}