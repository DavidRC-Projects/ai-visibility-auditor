import { createAdminClient } from "@/src/lib/supabase/admin";
import { normalizeWebsiteHost } from "@/src/lib/url/normalize";

export type FreeScanCheckoutLinkInput = {
  freeScanId: string;
  customerEmail: string;
  websiteUrl: string;
};

export type FreeScanCheckoutLinkResult =
  | { ok: true; freeScanId: string }
  | { ok: false; message: string };

export function freeScanIdFromFormValue(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) {
    return undefined;
  }
  return trimmed;
}

export async function resolveFreeScanForCheckout(
  input: FreeScanCheckoutLinkInput,
  now: Date = new Date(),
): Promise<FreeScanCheckoutLinkResult> {
  const { freeScanId } = input;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(freeScanId)) {
    return { ok: false, message: "Invalid free scan reference." };
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("free_scans")
    .select("id, customer_email, website_url, expires_at")
    .eq("id", freeScanId)
    .maybeSingle();

  if (error) {
    throw new Error(`Free scan lookup failed: ${error.message}`);
  }
  if (!data) {
    return { ok: false, message: "Free scan not found or no longer available." };
  }

  if (new Date(data.expires_at).getTime() <= now.getTime()) {
    return { ok: false, message: "That free scan has expired. Run a new scan from the homepage." };
  }

  const email = input.customerEmail.toLowerCase().trim();
  if (data.customer_email.toLowerCase() !== email) {
    return {
      ok: false,
      message: "Use the same email address you used for the free scan.",
    };
  }

  let submittedHost: string;
  try {
    submittedHost = normalizeWebsiteHost(new URL(input.websiteUrl).hostname);
  } catch {
    return { ok: false, message: "Enter a valid website URL." };
  }

  const scanHost = normalizeWebsiteHost(new URL(data.website_url).hostname);
  if (submittedHost !== scanHost) {
    return {
      ok: false,
      message: "Website must match the URL from your free scan.",
    };
  }

  return { ok: true, freeScanId: data.id };
}