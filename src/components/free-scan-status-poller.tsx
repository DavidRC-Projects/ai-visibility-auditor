"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function FreeScanStatusPoller({ token }: { token: string }) {
  const router = useRouter();

  useEffect(() => {
    const id = window.setInterval(() => {
      router.refresh();
    }, 4000);
    return () => window.clearInterval(id);
  }, [router, token]);

  return null;
}