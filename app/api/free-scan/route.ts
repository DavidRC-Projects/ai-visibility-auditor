import { NextResponse, type NextRequest } from "next/server";

import { hashClientIp } from "@/src/lib/free-scan/ip-hash";
import { startFreeScan } from "@/src/lib/free-scan/start-free-scan";
import { freeScanFormSchema } from "@/src/lib/free-scan/schema";

export const instant = false;

function clientIp(request: NextRequest): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? null;
  }
  return request.headers.get("x-real-ip");
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = freeScanFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please fix the errors in the form.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const ip = clientIp(request);
  const ipHash = ip ? hashClientIp(ip) : null;

  const result = await startFreeScan(parsed.data, { ipHash });

  if (!result.ok) {
    const status =
      result.code === "rate_limited" ? 429 : result.fieldErrors ? 400 : 400;
    return NextResponse.json(result, { status });
  }

  return NextResponse.json({
    ok: true,
    token: result.token,
    resultsPath: `/scan/${result.token}`,
  });
}