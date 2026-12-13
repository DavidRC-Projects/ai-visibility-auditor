import type { Metadata } from "next";

import { signInAction } from "@/app/actions/auth";
import { AuthForm } from "@/app/components/auth-form";
import { CustomerAppLayout } from "@/src/components/brand/customer-app-layout";
import { REPORT_RETENTION_DAYS } from "@/src/lib/reports/retention";

export const instant = false;

export const metadata: Metadata = {
  title: "Sign in · AI Visibility Auditor",
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<{ next?: string }>;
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

  return (
    <CustomerAppLayout>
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