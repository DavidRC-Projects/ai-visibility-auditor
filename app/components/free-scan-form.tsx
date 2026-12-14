"use client";

import { useState, type InputHTMLAttributes } from "react";
import { AppButton } from "@/src/components/brand/app-button";

type FieldErrors = Record<string, string[] | undefined>;

export function FreeScanForm() {
  const [pending, setPending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setMessage(null);
    setFieldErrors({});

    const form = e.currentTarget;
    const body = {
      businessName: String(new FormData(form).get("businessName") ?? ""),
      website: String(new FormData(form).get("website") ?? ""),
      industry: String(new FormData(form).get("industry") ?? ""),
      location: String(new FormData(form).get("location") ?? ""),
      email: String(new FormData(form).get("email") ?? ""),
      serviceFocus: String(new FormData(form).get("serviceFocus") ?? "") || undefined,
    };

    try {
      const res = await fetch("/api/free-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        fieldErrors?: FieldErrors;
        resultsPath?: string;
      };
      if (!res.ok || !data.ok || !data.resultsPath) {
        setFieldErrors(data.fieldErrors ?? {});
        setMessage(data.message ?? "Could not start free scan.");
        setPending(false);
        return;
      }
      window.location.assign(data.resultsPath);
    } catch {
      setMessage("Network error — please try again.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex w-full flex-col gap-4">
      <p className="rounded-xl border border-[#ddd6fe] bg-[#f5f3ff] px-4 py-3 text-sm text-[#1e1b4b]">
        No account required. We email nothing unless you buy a full report later.
      </p>
      <Field label="Business name" name="businessName" required errors={fieldErrors.businessName} />
      <Field
        label="Website"
        name="website"
        type="url"
        placeholder="https://www.yourbusiness.com"
        required
        errors={fieldErrors.website}
      />
      <Field label="Industry" name="industry" placeholder="e.g. Plumbing" required errors={fieldErrors.industry} />
      <Field label="Location" name="location" placeholder="e.g. London, UK" required errors={fieldErrors.location} />
      <Field
        label="Email"
        name="email"
        type="email"
        placeholder="you@yourbusiness.com"
        required
        errors={fieldErrors.email}
      />
      <Field
        label="Service focus (optional)"
        name="serviceFocus"
        placeholder="Emergency plumbers, boiler repairs…"
        errors={fieldErrors.serviceFocus}
      />
      {message && (
        <p className="text-sm text-[#b91c1c]" role="alert">
          {message}
        </p>
      )}
      <AppButton type="submit" disabled={pending} size="lg" className="w-full justify-between">
        {pending ? "Starting free scan…" : "Run free scan"}
      </AppButton>
    </form>
  );
}

function Field({
  label,
  name,
  errors,
  ...rest
}: {
  label: string;
  name: string;
  errors?: string[];
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-semibold text-[#1e1b4b]">{label}</span>
      <input
        name={name}
        className="rounded-xl border border-[#ddd6fe] bg-white px-4 py-3 text-[#0f172a] outline-none focus:border-[#7c3aed]"
        {...rest}
      />
      {errors?.[0] && <span className="text-xs text-[#b91c1c]">{errors[0]}</span>}
    </label>
  );
}