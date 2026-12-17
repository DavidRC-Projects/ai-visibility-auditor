import "server-only";

import { createAdminClient } from "@/src/lib/supabase/admin";
import {
  generateReportAccessToken,
  hashReportAccessToken,
} from "@/src/lib/reports/access-token";
import type { FreeScanFormInput } from "./schema";
import { normalizeWebsiteHost } from "@/src/lib/url/normalize";
import type { FreeScanResults } from "./free-scan-results";
import { FREE_SCAN_TTL_DAYS } from "./constants";

export async function countRecentFreeScansByEmail(email: string): Promise<number> {
  const admin = createAdminClient();
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count, error } = await admin
    .from("free_scans")
    .select("id", { count: "exact", head: true })
    .eq("customer_email", email.toLowerCase())
    .gte("created_at", since);
  if (error) {
    throw new Error(`Rate limit check failed: ${error.message}`);
  }
  return count ?? 0;
}

export async function countRecentFreeScansByIp(ipHash: string): Promise<number> {
  const admin = createAdminClient();
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count, error } = await admin
    .from("free_scans")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if (error) {
    throw new Error(`Rate limit check failed: ${error.message}`);
  }
  return count ?? 0;
}

export async function createFreeScanRecord(input: {
  form: FreeScanFormInput;
  websiteUrl: string;
  ipHash: string | null;
}): Promise<{ freeScanId: string; token: string }> {
  const admin = createAdminClient();
  const token = generateReportAccessToken();
  const tokenHash = hashReportAccessToken(token);
  const expiresAt = new Date(
    Date.now() + FREE_SCAN_TTL_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();

  const { data, error } = await admin
    .from("free_scans")
    .insert({
      customer_email: input.form.email.toLowerCase(),
      business_name: input.form.businessName,
      website_url: input.websiteUrl,
      website_host: normalizeWebsiteHost(input.websiteUrl),
      industry: input.form.industry,
      location: input.form.location,
      service_focus: input.form.serviceFocus ?? null,
      status: "pending",
      access_token_hash: tokenHash,
      ip_hash: input.ipHash,
      expires_at: expiresAt,
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(`Failed to create free scan: ${error?.message}`);
  }

  const { error: tokenError } = await admin.from("free_scan_status_tokens").insert({
    free_scan_id: data.id,
    token,
  });
  if (tokenError) {
    throw new Error(`Failed to store free scan token: ${tokenError.message}`);
  }

  return { freeScanId: data.id, token };
}

export async function loadFreeScanByToken(token: string) {
  const admin = createAdminClient();
  const tokenHash = hashReportAccessToken(token);

  const { data, error } = await admin
    .from("free_scans")
    .select(
      `
      id,
      customer_email,
      business_name,
      website_url,
      industry,
      location,
      service_focus,
      status,
      results,
      error_message,
      expires_at,
      created_at
    `,
    )
    .eq("access_token_hash", tokenHash)
    .maybeSingle();

  if (error) {
    throw new Error(`Free scan lookup failed: ${error.message}`);
  }
  if (!data) {
    return null;
  }

  return data as {
    id: string;
    customer_email: string;
    business_name: string;
    website_url: string;
    industry: string;
    location: string;
    service_focus: string | null;
    status: string;
    results: FreeScanResults | null;
    error_message: string | null;
    expires_at: string;
    created_at: string;
  };
}

export async function updateFreeScanStatus(
  freeScanId: string,
  patch: {
    status: "running" | "completed" | "failed";
    results?: FreeScanResults | null;
    error_message?: string | null;
  },
): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin
    .from("free_scans")
    .update({
      status: patch.status,
      results: patch.results ?? undefined,
      error_message: patch.error_message ?? undefined,
    })
    .eq("id", freeScanId);
  if (error) {
    throw new Error(`Failed to update free scan: ${error.message}`);
  }
}