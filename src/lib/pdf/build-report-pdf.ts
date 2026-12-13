import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

import type {
  ProviderBreakdown,
  ReportRecommendation,
} from "@/src/lib/analysis/score-report";

export type ReportPdfInput = {
  businessName: string;
  websiteUrl: string;
  industry: string;
  location: string;
  visibilityScore: number;
  mentionCount: number;
  answerCount: number;
  highlights: string[];
  recommendations: ReportRecommendation[];
  competitorNames: string[];
  providerBreakdown: ProviderBreakdown;
  questions: string[];
  generatedAt: Date;
};

const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;
const MARGIN = 50;
export async function buildReportPdf(input: ReportPdfInput): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  let page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;

  const drawLine = (
    text: string,
    opts?: { bold?: boolean; size?: number },
  ) => {
    const size = opts?.size ?? 11;
    const usedFont = opts?.bold ? fontBold : font;
    const maxWidth = PAGE_WIDTH - MARGIN * 2;
    const words = text.split(/\s+/);
    let line = "";

    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      const width = usedFont.widthOfTextAtSize(candidate, size);
      if (width > maxWidth && line) {
        ensureSpace(size + 4);
        page.drawText(line, { x: MARGIN, y, size, font: usedFont, color: rgb(0.1, 0.1, 0.1) });
        y -= size + 4;
        line = word;
      } else {
        line = candidate;
      }
    }
    if (line) {
      ensureSpace(size + 4);
      page.drawText(line, { x: MARGIN, y, size, font: usedFont, color: rgb(0.1, 0.1, 0.1) });
      y -= size + 4;
    }
  };

  function ensureSpace(needed: number) {
    if (y - needed < MARGIN) {
      page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      y = PAGE_HEIGHT - MARGIN;
    }
  }

  drawLine("AI Search Visibility Report", { bold: true, size: 18 });
  y -= 6;
  drawLine(input.businessName, { bold: true, size: 14 });
  drawLine(
    `${input.industry} · ${input.location} · ${input.websiteUrl}`,
    { size: 10 },
  );
  drawLine(
    `Generated ${input.generatedAt.toISOString().slice(0, 10)}`,
    { size: 9 },
  );
  y -= 8;

  drawLine(`Visibility score: ${input.visibilityScore} / 100`, {
    bold: true,
    size: 13,
  });
  drawLine(
    `Mentioned in ${input.mentionCount} of ${input.answerCount} provider answers across ChatGPT-style, Gemini, and Perplexity simulations.`,
  );
  y -= 6;

  drawLine("Key findings", { bold: true, size: 12 });
  for (const line of input.highlights) {
    drawLine(`• ${line}`);
  }
  y -= 6;

  const providerLines = Object.entries(input.providerBreakdown);
  if (providerLines.length > 0) {
    drawLine("Mentions by provider", { bold: true, size: 12 });
    for (const [provider, stats] of providerLines) {
      const rate =
        stats.total > 0
          ? Math.round((stats.mentions / stats.total) * 100)
          : 0;
      drawLine(
        `${provider}: ${stats.mentions}/${stats.total} answers (${rate}%)`,
      );
    }
    y -= 6;
  }

  if (input.questions.length > 0) {
    drawLine("Customer questions tested", { bold: true, size: 12 });
    for (const [i, question] of input.questions.slice(0, 12).entries()) {
      drawLine(`${i + 1}. ${question}`, { size: 10 });
    }
    y -= 6;
  }

  if (input.competitorNames.length > 0) {
    drawLine("Tracked competitors", { bold: true, size: 12 });
    drawLine(input.competitorNames.slice(0, 8).join(", "));
    y -= 6;
  }

  drawLine("Recommendations", { bold: true, size: 12 });
  for (const rec of input.recommendations) {
    drawLine(`${rec.title} (${rec.priority})`, { bold: true });
    drawLine(rec.detail);
    y -= 4;
  }

  drawLine(
    "This report uses rule-based scoring on stored provider answers. Enable live provider APIs for production-grade grounding.",
    { size: 9 },
  );

  return pdf.save();
}