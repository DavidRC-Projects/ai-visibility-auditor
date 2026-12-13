import { Plus_Jakarta_Sans } from "next/font/google";

import { CustomerAppLayout } from "@/src/components/brand/customer-app-layout";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export default function CheckoutLayout({ children }: LayoutProps<"/checkout">) {
  return (
    <div className={`${jakarta.variable} min-h-full font-[family-name:var(--font-jakarta)]`}>
      <CustomerAppLayout>{children}</CustomerAppLayout>
    </div>
  );
}