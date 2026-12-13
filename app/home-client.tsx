"use client";

import nextDynamic from "next/dynamic";

const MarketingHome = nextDynamic(
  () =>
    import("@/src/components/brand/marketing-home").then((m) => m.MarketingHome),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-[#07091a] p-8 text-white">
        <p className="text-lg font-semibold">Loading…</p>
      </div>
    ),
  },
);

export function HomeClient({ devCheckout }: { devCheckout: boolean }) {
  return <MarketingHome devCheckout={devCheckout} />;
}