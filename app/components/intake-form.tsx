"use client";

import { useActionState, type InputHTMLAttributes } from "react";

import {
  startCheckoutAction,
  type StartCheckoutActionState,
} from "@/app/actions/start-checkout";

const initialState: StartCheckoutActionState = { ok: true };

export function IntakeForm() {
  const [state, formAction, pending] = useActionState(
    startCheckoutAction,
    initialState,
  );

  return (
    <form action={formAction} className="flex w-full flex-col gap-5">
      <Field
        label="Business name"
        name="businessName"
        required
        errors={state.fieldErrors?.businessName}
      />
      <Field
        label="Website"
        name="website"
        type="url"
        placeholder="https://example.co.uk"
        required
        errors={state.fieldErrors?.website}
      />
      <Field
        label="Industry"
        name="industry"
        placeholder="Plumbing"
        required
        errors={state.fieldErrors?.industry}
      />
      <Field
        label="Location"
        name="location"
        placeholder="London"
        required
        errors={state.fieldErrors?.location}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        required
        errors={state.fieldErrors?.email}
      />
      <Field
        label="Service focus (optional)"
        name="serviceFocus"
        placeholder="Emergency plumbers, boiler repairs…"
        errors={state.fieldErrors?.serviceFocus}
      />

      {state.code === "domain_mismatch" && state.finalUrl && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm dark:border-amber-900 dark:bg-amber-950/50">
          <p className="text-amber-950 dark:text-amber-100">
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
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 inline-flex h-12 items-center justify-center rounded-full bg-zinc-900 px-6 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {pending ? "Checking website…" : "Continue"}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  errors,
  ...props
}: {
  label: string;
  name: string;
  errors?: string[];
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-zinc-800 dark:text-zinc-200">{label}</span>
      <input
        name={name}
        className="h-11 rounded-lg border border-zinc-200 bg-white px-3 text-zinc-900 outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
        {...props}
      />
      {errors?.map((err) => (
        <span key={err} className="text-red-600 dark:text-red-400">
          {err}
        </span>
      ))}
    </label>
  );
}