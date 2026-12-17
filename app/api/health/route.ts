import { NextResponse } from "next/server";

import { PRODUCT_NAME } from "@/src/lib/brand/product";
import { assessDeploymentReadiness } from "@/src/lib/ops/deployment-readiness";

export async function GET() {
  const readiness = assessDeploymentReadiness();

  return NextResponse.json({
    ok: true,
    service: "glassline",
    product: PRODUCT_NAME,
    readiness,
  });
}