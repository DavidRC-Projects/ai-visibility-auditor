import { NextResponse } from "next/server";

import { buildReportPdf } from "@/src/lib/pdf/build-report-pdf";
import { loadReportPdfInput } from "@/src/lib/pdf/load-pdf-input";
import { getReportByAccessToken } from "@/src/lib/reports/queries";

type RouteContext = { params: Promise<{ token: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { token } = await context.params;
  const report = await getReportByAccessToken(token);

  if (!report) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const input = await loadReportPdfInput(report.id);
  if (!input) {
    return NextResponse.json(
      { error: "Report is not ready for download" },
      { status: 409 },
    );
  }

  const bytes = await buildReportPdf(input);
  const safeName = input.businessName.replace(/[^\w.-]+/g, "-").slice(0, 60);

  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${safeName}-ai-visibility.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}