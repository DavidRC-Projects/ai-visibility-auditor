"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function PreviewScrollReveal({
  children,
  className = "",
  delayMs = 0,
}: {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${className} ${visible ? "preview-step-visible" : ""}`.trim()}
      style={{
        opacity: visible ? undefined : 0,
        animationDelay: visible ? `${delayMs}ms` : undefined,
      }}
    >
      {children}
    </div>
  );
}