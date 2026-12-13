import { NextResponse } from "next/server";

import { buildReportPdf } from "@/src/lib/pdf/build-report-pdf";
import { loadReportPdfInput } from "@/src/lib/pdf/load-pdf-input";
import { getSessionUser } from "@/src/lib/auth/session";
import { resolveReportAccess } from "@/src/lib/reports/resolve-report-access";

type RouteContext = { params: Promise<{ token: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { token } = await context.params;
  const user = await getSessionUser();
  const access = await resolveReportAccess(token, user);

  if (!access.ok) {
    const status =
      access.reason === "login_required"
        ? 401
        : access.reason === "forbidden"
          ? 403
          : access.reason === "expired"
            ? 410
            : 404;
    return NextResponse.json({ error: "Not available" }, { status });
  }

  const report = access.report;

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