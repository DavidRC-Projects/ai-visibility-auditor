import "server-only";

import { createAdminClient } from "@/src/lib/supabase/admin";
import type { SessionUser } from "@/src/lib/auth/session";
import { isReportExpired } from "@/src/lib/reports/retention";
import { getReportByAccessToken, type ReportViewModel } from "@/src/lib/reports/queries";

export type ResolvedReportAccess =
  | {
      ok: true;
      report: ReportViewModel;
    }
  | {
      ok: false;
      reason: "not_found" | "expired" | "login_required" | "forbidden";
    };

async function claimReportForUser(
  reportId: string,
  businessId: string,
  userId: string,
): Promise<void> {
  const admin = createAdminClient();
  const now = new Date().toISOString();

  const { error: reportError } = await admin
    .from("reports")
    .update({ user_id: userId, updated_at: now })
    .eq("id", reportId)
    .is("user_id", null);

  if (reportError) {
    throw new Error(`Failed to claim report: ${reportError.message}`);
  }

  await admin
    .from("businesses")
    .update({ user_id: userId, updated_at: now })
    .eq("id", businessId)
    .is("user_id", null);

  const { error: paymentError } = await admin
    .from("payments")
    .update({ user_id: userId, updated_at: now })
    .eq("report_id", reportId)
    .is("user_id", null);

  if (paymentError) {
    throw new Error(`Failed to claim payment row: ${paymentError.message}`);
  }
}

export async function resolveReportAccess(
  token: string,
  user: SessionUser | null,
): Promise<ResolvedReportAccess> {
  const row = await getReportByAccessToken(token);
  if (!row) {
    return { ok: false, reason: "not_found" };
  }

  if (isReportExpired(row.expiresAt)) {
    return { ok: false, reason: "expired" };
  }

  if (!user) {
    return { ok: false, reason: "login_required" };
  }

  if (row.userId && row.userId !== user.id) {
    return { ok: false, reason: "forbidden" };
  }

  if (!row.userId) {
    if (row.customerEmail.toLowerCase() !== user.email.toLowerCase()) {
      return { ok: false, reason: "forbidden" };
    }
    await claimReportForUser(row.id, row.businessId, user.id);
    row.userId = user.id;
  }

  return {
    ok: true,
    report: {
      id: row.id,
      status: row.status,
      businessName: row.businessName,
      customerEmail: row.customerEmail,
      stripeCheckoutSessionId: row.stripeCheckoutSessionId,
      statusEmailError: row.statusEmailError,
      coverage: row.coverage,
      expiresAt: row.expiresAt,
    },
  };
}