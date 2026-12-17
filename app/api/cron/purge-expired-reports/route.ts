import { NextResponse } from "next/server";

import { purgeExpiredFreeScans } from "@/src/lib/free-scan/purge-expired";
import { purgeExpiredReports } from "@/src/lib/reports/purge-expired";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return NextResponse.json({ error: "Cron not configured" }, { status: 503 });
  }

  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [deletedReports, deletedFreeScans] = await Promise.all([
    purgeExpiredReports(),
    purgeExpiredFreeScans(),
  ]);
  return NextResponse.json({
    ok: true,
    deletedReports,
    deletedFreeScans,
    deleted: deletedReports + deletedFreeScans,
  });
}