"use client";

import Link from "next/link";
import { Bell, Menu, Building2, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/providers/auth-provider";
import { NavProfileMenu } from "@/components/nav/nav-profile-menu";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/dashboard/university", label: "Dashboard" },
  { href: "/dashboard/university/courses", label: "Courses" },
  { href: "/dashboard/university/applications", label: "Applications" },
  { href: "/dashboard/university/reviews", label: "Reviews" },
  { href: "/dashboard/university/details", label: "Details" },
];

export function UniversityNav() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/dashboard/university" className="flex items-center gap-2 text-xl font-bold tracking-tight text-foreground">
          UniFy
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">
            <Building2 className="size-3" /> {user?.username || "University"}
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm font-medium text-muted-foreground hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Button variant="outline" size="icon" aria-label="Notifications">
            <Bell className="size-4" />
          </Button>
          <NavProfileMenu
            name={user?.username || "University Admin"}
            email={user?.email || "university@unify.com"}
            items={[
              { label: "University Profile", href: "/dashboard/university/details" },
              {
                label: "Logout",
                destructive: true,
                onClick: async () => {
                  await logout();
                  window.location.href = "/login";
                },
              },
            ]}
          />
        </div>

        <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen((p) => !p)}>
          {open ? <X className="size-4" /> : <Menu className="size-4" />}
        </Button>
      </div>

      {open ? (
        <div className="border-t bg-background px-6 py-4 md:hidden">
          <div className="space-y-3">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="block text-sm text-foreground" onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </header>
  );
}
