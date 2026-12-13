"use client";

import Link from "next/link";
import { useActionState } from "react";

import type { AuthActionState } from "@/app/actions/auth";
import { AppButton } from "@/src/components/brand/app-button";
import { customer } from "@/src/lib/brand/customer-theme";

const initialState: AuthActionState = { ok: true };

type Props = {
  mode: "sign-in" | "sign-up";
  next: string;
  action: (
    prev: AuthActionState,
    formData: FormData,
  ) => Promise<AuthActionState>;
  alternateHref: string;
  alternateLabel: string;
  title: string;
  subtitle: string;
};

export function AuthForm({
  mode,
  next,
  action,
  alternateHref,
  alternateLabel,
  title,
  subtitle,
}: Props) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-[#0f172a]">{title}</h1>
        <p className={`mt-2 ${customer.muted}`}>{subtitle}</p>
      </div>

      <form
        action={formAction}
        className={`${customer.card} flex flex-col gap-4 border-[#c4b5fd]/40`}
      >
        <input type="hidden" name="next" value={next} />
        <label className="flex flex-col gap-1.5 text-sm font-medium text-[#1e1b4b]">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            className="h-11 w-full rounded-xl border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] outline-none focus:border-[#7c3aed] focus:ring-2 focus:ring-[#7c3aed]/25"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-[#1e1b4b]">
          Password
          <input
            name="password"
            type="password"
            autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
            required
            minLength={mode === "sign-up" ? 8 : undefined}
            className="h-11 w-full rounded-xl border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] outline-none focus:border-[#7c3aed] focus:ring-2 focus:ring-[#7c3aed]/25"
          />
        </label>

        {state.message ? (
          <p
            className={`text-sm ${state.ok ? "text-emerald-700" : "text-rose-700"}`}
            role={state.ok ? "status" : "alert"}
          >
            {state.message}
          </p>
        ) : null}

        <AppButton type="submit" disabled={pending} className="w-full">
          {pending
            ? "Please wait…"
            : mode === "sign-in"
              ? "Sign in"
              : "Create account"}
        </AppButton>
      </form>

      <p className={`text-center text-sm ${customer.muted}`}>
        <Link href={alternateHref} className="font-semibold text-[#6d28d9] hover:underline">
          {alternateLabel}
        </Link>
      </p>
    </div>
  );
}