import type { ReactNode } from "react";

const anchorClass = "scroll-mt-28";

export function TransparencySectionShell({
  id,
  children,
  className = "",
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`${anchorClass} px-4 py-14 sm:px-6 lg:py-18 ${className}`}>
      <div className="mx-auto max-w-3xl lg:max-w-5xl">{children}</div>
    </section>
  );
}