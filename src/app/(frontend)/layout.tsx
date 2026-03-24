"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/nav/navbar";

const hiddenNavbarRoutes = ["/login", "/register"];

export default function FrontendLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const hideNavbar = hiddenNavbarRoutes.some((route) => pathname?.startsWith(route));

  return (
    <div className="min-h-screen bg-slate-50 text-foreground dark:bg-slate-950">
      {!hideNavbar ? <Navbar /> : null}
      <main>{children}</main>
    </div>
  );
}
