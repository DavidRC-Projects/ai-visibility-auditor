import "server-only";

import { SafeUrlError, probeWebsiteUrl } from "@/src/lib/url/safe-url";
import { decideFreeScanRateLimit } from "./rate-limit";
import {
  countRecentFreeScansByEmail,
  countRecentFreeScansByIp,
  createFreeScanRecord,
} from "./queries";
import { freeScanFormSchema, type FreeScanFormInput } from "./schema";
import { scheduleFreeScanProcessing } from "./schedule-free-scan";

export type StartFreeScanResult =
  | { ok: true; token: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]>; code?: string };

export async function startFreeScan(
  raw: FreeScanFormInput,
  options: { ipHash: string | null },
): Promise<StartFreeScanResult> {
  const parsed = freeScanFormSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Please fix the errors in the form.",
    };
  }

  const data = parsed.data;
  const emailCount = await countRecentFreeScansByEmail(data.email);
  const ipCount = options.ipHash
    ? await countRecentFreeScansByIp(options.ipHash)
    : 0;
  const rate = decideFreeScanRateLimit({
    emailScansLast24h: emailCount,
    ipScansLast24h: ipCount,
  });
  if (!rate.allowed) {
    return { ok: false, message: rate.reason, code: "rate_limited" };
  }

  const probe = await probeWebsiteUrl(data.website);
  if (!probe.ok) {
    const message =
      probe.error.code === "http_error"
        ? "We could not reach your website. Check the URL and try again."
        : probe.error.message;
    return {
      ok: false,
      message,
      fieldErrors: { website: [message] },
    };
  }

  const websiteUrl = probe.finalUrl.toString();

  const { freeScanId, token } = await createFreeScanRecord({
    form: data,
    websiteUrl,
    ipHash: options.ipHash,
  });

  scheduleFreeScanProcessing({
    freeScanId,
    businessName: data.businessName,
    websiteUrl,
    industry: data.industry,
    location: data.location,
    serviceFocus: data.serviceFocus,
  });

  return { ok: true, token };
}