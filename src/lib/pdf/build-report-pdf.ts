import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

import type {
  FixRecommendation,
  OpportunityFinding,
} from "@/src/lib/analysis/opportunities-types";
import type {
  ProviderBreakdown,
  ReportRecommendation,
} from "@/src/lib/analysis/score-report";
import { loadScoreBandPng } from "@/src/lib/brand/load-score-image";
import { PRODUCT_PDF_TITLE } from "@/src/lib/brand/product";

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
  opportunities: OpportunityFinding[];
  fixRecommendations: FixRecommendation[];
  competitorNames: string[];
  providerBreakdown: ProviderBreakdown;
  questions: string[];
  generatedAt: Date;
};

const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;
const MARGIN = 50;

const PAPER = rgb(0.965, 0.945, 0.91);
const INK = rgb(0.11, 0.098, 0.09);
const INK_MUTED = rgb(0.36, 0.325, 0.29);
const ACCENT = rgb(0.769, 0.361, 0.243);

function paintPageBackground(
  page: ReturnType<PDFDocument["addPage"]>,
): void {
  page.drawRectangle({
    x: 0,
    y: 0,
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
    color: PAPER,
  });
}

export async function buildReportPdf(input: ReportPdfInput): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const scorePng = await loadScoreBandPng(input.visibilityScore);
  const scoreImage = await pdf.embedPng(scorePng);
  const scoreImageSize = 100;

  let page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  paintPageBackground(page);
  let y = PAGE_HEIGHT - MARGIN;

  const drawLine = (
    text: string,
    opts?: { bold?: boolean; size?: number; color?: ReturnType<typeof rgb> },
  ) => {
    const size = opts?.size ?? 11;
    const usedFont = opts?.bold ? fontBold : font;
    const color = opts?.color ?? INK;
    const maxWidth = PAGE_WIDTH - MARGIN * 2;
    const words = text.split(/\s+/);
    let line = "";

    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      const width = usedFont.widthOfTextAtSize(candidate, size);
      if (width > maxWidth && line) {
        ensureSpace(size + 4);
        page.drawText(line, {
          x: MARGIN,
          y,
          size,
          font: usedFont,
          color,
        });
        y -= size + 4;
        line = word;
      } else {
        line = candidate;
      }
    }
    if (line) {
      ensureSpace(size + 4);
      page.drawText(line, { x: MARGIN, y, size, font: usedFont, color });
      y -= size + 4;
    }
  };

  function ensureSpace(needed: number) {
    if (y - needed < MARGIN) {
      page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      paintPageBackground(page);
      y = PAGE_HEIGHT - MARGIN;
    }
  }

  page.drawImage(scoreImage, {
    x: MARGIN,
    y: y - scoreImageSize,
    width: scoreImageSize,
    height: scoreImageSize,
  });

  const scoreTextX = MARGIN + scoreImageSize + 16;
  page.drawText("Visibility score", {
    x: scoreTextX,
    y: y - 18,
    size: 10,
    font: fontBold,
    color: ACCENT,
  });
  page.drawText(`${input.visibilityScore} / 100`, {
    x: scoreTextX,
    y: y - 48,
    size: 28,
    font: fontBold,
    color: INK,
  });
  page.drawText(
    `Mentioned in ${input.mentionCount} of ${input.answerCount} provider answers`,
    {
      x: scoreTextX,
      y: y - 68,
      size: 10,
      font,
      color: INK_MUTED,
    },
  );
  y -= scoreImageSize + 20;

  drawLine(PRODUCT_PDF_TITLE, { bold: true, size: 16, color: INK });
  y -= 4;
  drawLine(input.businessName, { bold: true, size: 13 });
  drawLine(`${input.industry} · ${input.location} · ${input.websiteUrl}`, {
    size: 10,
    color: INK_MUTED,
  });
  drawLine(`Generated ${input.generatedAt.toISOString().slice(0, 10)}`, {
    size: 9,
    color: INK_MUTED,
  });
  y -= 8;

  drawLine(
    "Findings reflect tested customer questions and providers—not verified lost sales.",
    { size: 9, color: INK_MUTED },
  );
  y -= 6;

  drawLine("Missed AI opportunities", { bold: true, size: 12 });
  if (input.opportunities.length === 0) {
    drawLine("No major visibility gaps were found in tested questions.", {
      color: INK_MUTED,
    });
  } else {
    for (const opp of input.opportunities.slice(0, 8)) {
      drawLine(`${opp.questionText} (${opp.band.replace("_", " ")})`, {
        bold: true,
        size: 10,
      });
      drawLine(
        `Your business: ${opp.businessMentions}/${opp.totalAnswers} answers · Competitors: ${opp.competitorAnswerCount}/${opp.totalAnswers}`,
        { size: 9, color: INK_MUTED },
      );
      y -= 3;
    }
  }
  y -= 6;

  drawLine("Improvement actions", { bold: true, size: 12 });
  for (const fix of input.fixRecommendations.slice(0, 6)) {
    drawLine(`Priority ${fix.priority}: ${fix.title}`, { bold: true, size: 10 });
    drawLine(fix.rationale, { size: 9, color: INK_MUTED });
    y -= 3;
  }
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
    drawLine(rec.detail, { color: INK_MUTED });
    y -= 4;
  }

  drawLine(
    "This report uses rule-based scoring on stored provider answers. Enable live provider APIs for production-grade grounding.",
    { size: 9, color: INK_MUTED },
  );

  return pdf.save();
}