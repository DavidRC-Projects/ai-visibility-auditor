"use client";

import Link from "next/link";
import { useActionState, useEffect, useState, type InputHTMLAttributes } from "react";

import { createClient } from "@/src/lib/supabase/client";

import {
  startCheckoutAction,
  type StartCheckoutActionState,
} from "@/app/actions/start-checkout";
import { AppButton } from "@/src/components/brand/app-button";
import { brand } from "@/src/lib/brand/styles";
import type { IntakePrefill } from "@/src/lib/intake/prefill";

const initialState: StartCheckoutActionState = { ok: true };

type Props = {
  variant?: "default" | "preview";
  accountEmail?: string;
  prefill?: IntakePrefill;
};

export function IntakeFormWithAccount(props: Omit<Props, "accountEmail">) {
  const [accountEmail, setAccountEmail] = useState<string | undefined>();

  useEffect(() => {
    const supabase = createClient();
    void supabase.auth.getUser().then(({ data }) => {
      setAccountEmail(data.user?.email ?? undefined);
    });
  }, []);

  return <IntakeForm {...props} accountEmail={accountEmail} />;
}

export function IntakeForm({ variant = "default", accountEmail, prefill }: Props) {
  const [state, formAction, pending] = useActionState(
    startCheckoutAction,
    initialState,
  );

  const isPreview = variant === "preview";

  return (
    <form
      action={formAction}
      className={isPreview ? "mt-6 flex w-full flex-col gap-4" : "flex w-full flex-col gap-5"}
    >
      {prefill?.freeScanId ? (
        <input type="hidden" name="freeScanId" value={prefill.freeScanId} />
      ) : null}
      {!accountEmail && (
        <p className="rounded-xl border border-[#ddd6fe] bg-[#f5f3ff] px-4 py-3 text-sm text-[#1e1b4b]">
          <Link href="/signup?next=%2F%23intake" className="font-semibold text-[#6d28d9] underline">
            Create an account
          </Link>{" "}
          or{" "}
          <Link href="/login?next=%2F%23intake" className="font-semibold text-[#6d28d9] underline">
            sign in
          </Link>{" "}
          before continuing — your report stays in My reports for 30 days.
        </p>
      )}
      <Field
        variant={variant}
        icon="case"
        label="Business name"
        name="businessName"
        placeholder={isPreview ? "e.g. Acme Ltd" : undefined}
        defaultValue={prefill?.businessName}
        required
        errors={state.fieldErrors?.businessName}
      />
      <Field
        variant={variant}
        icon="globe"
        label="Website"
        name="website"
        type="url"
        placeholder={isPreview ? "https://www.yourbusiness.com" : "https://example.co.uk"}
        defaultValue={prefill?.website}
        required
        errors={state.fieldErrors?.website}
      />
      <Field
        variant={variant}
        icon="chart"
        label="Industry"
        name="industry"
        placeholder={isPreview ? "e.g. Plumbing" : "Plumbing"}
        defaultValue={prefill?.industry}
        required
        errors={state.fieldErrors?.industry}
      />
      <Field
        variant={variant}
        icon="pin"
        label="Location"
        name="location"
        placeholder={isPreview ? "e.g. London, UK" : "London"}
        defaultValue={prefill?.location}
        required
        errors={state.fieldErrors?.location}
      />
      <Field
        variant={variant}
        icon="mail"
        label="Email"
        name="email"
        type="email"
        placeholder={isPreview ? "you@yourbusiness.com" : undefined}
        defaultValue={accountEmail}
        readOnly={Boolean(accountEmail)}
        required
        errors={state.fieldErrors?.email}
      />
      <Field
        variant={variant}
        icon={isPreview ? "chart" : undefined}
        label="Service focus (optional)"
        name="serviceFocus"
        placeholder="Emergency plumbers, boiler repairs…"
        defaultValue={prefill?.serviceFocus}
        errors={state.fieldErrors?.serviceFocus}
      />

      {state.code === "domain_mismatch" && state.finalUrl && (
        <div
          className={
            isPreview
              ? "rounded-xl border border-[#c4b5fd] bg-[#f5f3ff] p-4 text-sm text-[#1e1b4b]"
              : "rounded-xl border border-accent/30 bg-accent-soft p-4 text-sm"
          }
        >
          <p className="text-ink">
            Your website redirects to{" "}
            <span className="font-mono text-xs">{state.finalUrl}</span>. Confirm
            you want to use that destination for this report.
          </p>
          <input type="hidden" name="confirmedFinalUrl" value={state.finalUrl} />
          <label className="mt-3 flex items-center gap-2">
            <input type="checkbox" name="confirmDomainRedirect" className="h-4 w-4" />
            <span>I confirm this is my business website</span>
          </label>
        </div>
      )}

      {state.message && !state.ok && state.code !== "domain_mismatch" && (
        <p className={isPreview ? "text-sm text-[#b91c1c]" : brand.error} role="alert">
          {state.message}
          {state.code === "auth_required" ? (
            <>
              {" "}
              <Link href="/login?next=%2F%23intake" className="font-semibold underline">
                Sign in
              </Link>
            </>
          ) : null}
        </p>
      )}

      {isPreview ? (
        <AppButton type="submit" disabled={pending} size="lg" fullWidth>
          {pending ? "Checking website…" : "Continue"}
        </AppButton>
      ) : (
        <AppButton type="submit" disabled={pending} size="md" fullWidth className="mt-1">
          {pending ? "Checking website…" : "Continue"}
        </AppButton>
      )}
    </form>
  );
}

function Field({
  variant = "default",
  icon,
  label,
  name,
  errors,
  ...props
}: {
  variant?: "default" | "preview";
  icon?: "case" | "globe" | "chart" | "pin" | "mail";
  label: string;
  name: string;
  errors?: string[];
} & InputHTMLAttributes<HTMLInputElement>) {
  if (variant === "preview") {
    return (
      <label className="block">
        <span className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-[#1e1b4b]">
          {icon ? <FieldGlyph name={icon} /> : null}
          {label}
        </span>
        <input
          name={name}
          className="h-11 w-full rounded-xl border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] outline-none placeholder:text-[#94a3b8] focus:border-[#7c3aed] focus:ring-2 focus:ring-[#7c3aed]/25"
          {...props}
        />
        {errors?.map((err) => (
          <span key={err} className="mt-1 block text-xs text-[#b91c1c]">
            {err}
          </span>
        ))}
      </label>
    );
  }

  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className={brand.label}>{label}</span>
      <input name={name} className={brand.input} {...props} />
      {errors?.map((err) => (
        <span key={err} className={brand.error}>
          {err}
        </span>
      ))}
    </label>
  );
}

function FieldGlyph({ name }: { name: "case" | "globe" | "chart" | "pin" | "mail" }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    "aria-hidden": true as const,
    className: "text-[#7c3aed]",
  };
  if (name === "case") {
    return (
      <svg {...common}>
        <path d="M8 7V5h8v2M4 9h16v10H4z" fill="none" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }
  if (name === "globe") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M4 12h16M12 4c2 2.5 2 13.5 0 16M12 4c-2 2.5-2 13.5 0 16" fill="none" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }
  if (name === "chart") {
    return (
      <svg {...common}>
        <path d="M4 19V10M10 19V6M16 19v-7M21 19H3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "pin") {
    return (
      <svg {...common}>
        <path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="10" r="2" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M4 6h16v12H4z" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}