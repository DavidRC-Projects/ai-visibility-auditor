"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { signOutAction } from "@/app/actions/auth";
import { AppButtonLink } from "@/src/components/brand/app-button";
import { createClient } from "@/src/lib/supabase/client";

export function AuthNav() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    const supabase = createClient();
    void supabase.auth.getSession().then(({ data }) => {
      setSignedIn(Boolean(data.session));
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
    });

    return () => subscription.unsubscribe();
  }, []);

  if (signedIn === null) {
    return <span className="h-8 w-16" aria-hidden />;
  }

  if (signedIn) {
    return (
      <InputPair>
        <Link
          href="/account/reports"
          className="text-sm font-medium text-white/85 hover:text-white"
        >
          My reports
        </Link>
        <form action={signOutAction}>
          <button
            type="submit"
            className="text-sm font-medium text-white/55 hover:text-white/85"
          >
            Sign out
          </button>
        </form>
      </InputPair>
    );
  }

  return (
    <InputPair>
      <Link
        href="/login"
        className="text-sm font-medium text-white/85 hover:text-white"
      >
        Sign in
      </Link>
      <AppButtonLink href="/signup" size="sm" variant="secondary">
        Create account
      </AppButtonLink>
    </InputPair>
  );
}

function InputPair({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center gap-3">{children}</div>;
}