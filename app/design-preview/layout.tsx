import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";

import "./preview-animations.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Design preview (ohako direction)",
  robots: { index: false, follow: false },
};

export default function DesignPreviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${jakarta.variable} font-[family-name:var(--font-jakarta)]`}>
      {children}
    </div>
  );
}