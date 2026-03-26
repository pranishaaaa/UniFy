"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/nav/navbar";

const hiddenNavbarRoutes = [
  "/login",
  "/register",
  "/dashboard/admin",
  "/dashboard/university",
];

export default function FrontendLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const hideNavbar = hiddenNavbarRoutes.some((route) =>
    pathname?.startsWith(route),
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
      </div>
      {!hideNavbar ? <Navbar /> : null}
      <main>{children}</main>
    </div>
  );
}
