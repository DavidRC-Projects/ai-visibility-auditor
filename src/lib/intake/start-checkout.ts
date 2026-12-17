import "server-only";

import { SafeUrlError, probeWebsiteUrl } from "@/src/lib/url/safe-url";
import { normalizeWebsiteHost } from "@/src/lib/url/normalize";
import { intakeFormSchema, type IntakeFormInput } from "./schema";
import { isStripePaymentsEnabled } from "@/src/lib/payments/config";
import {
  createPendingReportWithoutStripe,
  createPendingReportWithCheckout,
} from "./create-pending-report";
import { reuseOpenPendingCheckout } from "./reuse-checkout";
import { getSessionUser } from "@/src/lib/auth/session";
import { resolveFreeScanForCheckout } from "@/src/lib/free-scan/validate-free-scan-link";

export type StartCheckoutResult =
  | { ok: true; statusToken: string; checkoutUrl?: string }
  | { ok: false; fieldErrors?: Record<string, string[]>; message: string; code?: string; finalUrl?: string };

export async function startCheckout(
  raw: IntakeFormInput,
): Promise<StartCheckoutResult> {
  const parsed = intakeFormSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Please fix the errors in the form.",
    };
  }

  const data = parsed.data;

  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return {
      ok: false,
      code: "auth_required",
      message: "Sign in or create an account before starting a report.",
    };
  }

  if (data.email.toLowerCase() !== sessionUser.email.toLowerCase()) {
    return {
      ok: false,
      message: "Use the same email address as your account.",
      fieldErrors: {
        email: ["Must match your signed-in account email."],
      },
    };
  }

  const probe = await probeWebsiteUrl(data.website);

  if (!probe.ok) {
    const message =
      probe.error.code === "http_error"
        ? "We could not reach your website. Check the URL and try again."
        : "That website URL is not allowed or could not be validated.";
    return { ok: false, message, code: probe.error.code };
  }

  const websiteUrl = probe.finalUrl.toString();

  if (probe.domainMismatch && !data.confirmDomainRedirect) {
    return {
      ok: false,
      message:
        "Your website redirects to a different domain. Confirm you want to continue with the destination site.",
      code: "domain_mismatch",
      finalUrl: websiteUrl,
    };
  }

  if (
    data.confirmDomainRedirect &&
    data.confirmedFinalUrl &&
    data.confirmedFinalUrl !== websiteUrl
  ) {
    return {
      ok: false,
      message: "Redirect confirmation is out of date. Please submit again.",
      code: "domain_mismatch",
      finalUrl: websiteUrl,
    };
  }

  const websiteHost = normalizeWebsiteHost(probe.finalUrl.hostname);

  let linkedFreeScanId: string | undefined;
  if (data.freeScanId) {
    const link = await resolveFreeScanForCheckout({
      freeScanId: data.freeScanId,
      customerEmail: data.email,
      websiteUrl,
    });
    if (!link.ok) {
      return {
        ok: false,
        message: link.message,
        fieldErrors: { website: [link.message] },
      };
    }
    linkedFreeScanId = link.freeScanId;
  }

  const reused = await reuseOpenPendingCheckout({
    customerEmail: data.email,
    websiteHost,
    userId: sessionUser.id,
  });
  if (reused) {
    return {
      ok: true,
      statusToken: reused.accessToken,
      ...(reused.checkoutUrl ? { checkoutUrl: reused.checkoutUrl } : {}),
    };
  }

  const intakeInput = {
    businessName: data.businessName,
    websiteUrl,
    industry: data.industry,
    location: data.location,
    customerEmail: data.email,
    serviceFocus: data.serviceFocus,
    userId: sessionUser.id,
    freeScanId: linkedFreeScanId,
  };

  try {
    if (!isStripePaymentsEnabled()) {
      const created = await createPendingReportWithoutStripe(intakeInput);
      return { ok: true, statusToken: created.accessToken };
    }

    const created = await createPendingReportWithCheckout(intakeInput);

    if (!created.ok) {
      return { ok: false, message: created.reason };
    }

    return {
      ok: true,
      checkoutUrl: created.checkoutUrl,
      statusToken: created.accessToken,
    };
  } catch (err) {
    if (err instanceof SafeUrlError) {
      return { ok: false, message: err.message, code: err.code };
    }
    throw err;
  }
}