"use server";

import { skipPaymentAndStartReport } from "@/src/lib/payments/dev-skip";
import { revalidatePath } from "next/cache";

export async function devSkipPaymentAction(accessToken: string): Promise<void> {
  const result = await skipPaymentAndStartReport(accessToken);
  if (!result.ok) {
    throw new Error(result.message);
  }
  revalidatePath(`/reports/${accessToken}`);
}