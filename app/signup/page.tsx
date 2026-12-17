import type { Metadata } from "next";

import { signUpAction } from "@/app/actions/auth";
import { AuthForm } from "@/app/components/auth-form";
import { CustomerAppLayout } from "@/src/components/brand/customer-app-layout";
import { pageTitle } from "@/src/lib/brand/product";
import { REPORT_RETENTION_DAYS } from "@/src/lib/reports/retention";

export const instant = false;

export const metadata: Metadata = {
  title: pageTitle("Create account"),
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<{ next?: string }>;
};

function safeNext(next: string | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return "/#intake";
  }
  return next;
}

export default async function SignUpPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const next = safeNext(params.next);

  return (
    <CustomerAppLayout>
      <AuthForm
        mode="sign-up"
        next={next}
        action={signUpAction}
        title="Create account"
        subtitle={`Use the same email on the intake form. Reports stay in your account for ${REPORT_RETENTION_DAYS} days.`}
        alternateHref={`/login?next=${encodeURIComponent(next)}`}
        alternateLabel="Already have an account? Sign in"
      />
    </CustomerAppLayout>
  );
}