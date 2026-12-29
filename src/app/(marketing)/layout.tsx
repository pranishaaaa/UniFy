import type { ReactNode } from "react";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Navbar } from "@/components/nav/navbar";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
