"use server";

import { startCheckout } from "@/src/lib/intake/start-checkout";
import type { IntakeFormInput } from "@/src/lib/intake/schema";
import { redirect } from "next/navigation";

export type StartCheckoutActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
  code?: string;
  finalUrl?: string;
  statusToken?: string;
};

export async function startCheckoutAction(
  _prev: StartCheckoutActionState,
  formData: FormData,
): Promise<StartCheckoutActionState> {
  const input: IntakeFormInput = {
    businessName: String(formData.get("businessName") ?? ""),
    website: String(formData.get("website") ?? ""),
    industry: String(formData.get("industry") ?? ""),
    location: String(formData.get("location") ?? ""),
    email: String(formData.get("email") ?? ""),
    serviceFocus: String(formData.get("serviceFocus") ?? "") || undefined,
    confirmDomainRedirect: formData.get("confirmDomainRedirect") === "on",
    confirmedFinalUrl: String(formData.get("confirmedFinalUrl") ?? "") || undefined,
    freeScanId: String(formData.get("freeScanId") ?? "") || undefined,
  };

  const result = await startCheckout(input);

  if (!result.ok) {
    return {
      ok: false,
      message: result.message,
      fieldErrors: result.fieldErrors,
      code: result.code,
      finalUrl: result.finalUrl,
    };
  }

  if (result.checkoutUrl) {
    redirect(result.checkoutUrl);
  }

  redirect(`/reports/${result.statusToken}`);
}