import type { Metadata } from "next";

import { signInAction } from "@/app/actions/auth";
import { AuthForm } from "@/app/components/auth-form";
import { CustomerAppLayout } from "@/src/components/brand/customer-app-layout";
import { pageTitle } from "@/src/lib/brand/product";
import { REPORT_RETENTION_DAYS } from "@/src/lib/reports/retention";

export const instant = false;

export const metadata: Metadata = {
  title: pageTitle("Sign in"),
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<{ next?: string; error?: string }>;
};

function safeNext(next: string | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return "/";
  }
  return next;
}

export default async function LoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const next = safeNext(params.next);
  const confirmationFailed = params.error === "confirmation";

  return (
    <CustomerAppLayout>
      {confirmationFailed && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Email confirmation link expired or was invalid. Sign in after confirming, or sign up
          again.
        </p>
      )}
      <AuthForm
        mode="sign-in"
        next={next}
        action={signInAction}
        title="Sign in"
        subtitle={`Access your reports and PDF downloads. Reports are removed after ${REPORT_RETENTION_DAYS} days.`}
        alternateHref={`/signup?next=${encodeURIComponent(next)}`}
        alternateLabel="Create an account"
      />
    </CustomerAppLayout>
  );
}