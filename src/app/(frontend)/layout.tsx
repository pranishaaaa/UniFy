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
      {!hideNavbar ? <Navbar /> : null}
      <main>{children}</main>
    </div>
  );
}
