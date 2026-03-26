"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { NavProfileMenu } from "@/components/nav/nav-profile-menu";
import { Button } from "@/components/ui/button";
import { UserNotificationsMenu } from "@/components/nav/user-notifications-menu";

const links = [
  { href: "/dashboard", label: "Home" },
  { href: "/universities#all-universities", label: "Discover" },
  { href: "/universities/compare", label: "Compare" },
  { href: "/chat", label: "Chat" },
  { href: "/favorites", label: "Favorites" },
  { href: "/profile/applications", label: "My Applications" },
];

export function UserNav() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link
          href="/dashboard"
          className="bg-linear-to-r from-primary to-accent bg-clip-text text-xl font-bold tracking-tight text-transparent"
        >
          UniFy
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                pathname === link.href || pathname.startsWith(`${link.href}/`)
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <UserNotificationsMenu />
          <NavProfileMenu
            name={user?.username || "User"}
            email={user?.email || "user@unify.com"}
            items={[
              { label: "Edit Profile", href: "/profile" },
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

        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setOpen((p) => !p)}
        >
          {open ? <X className="size-4" /> : <Menu className="size-4" />}
        </Button>
      </div>

      {open ? (
        <div className="border-t bg-background px-6 py-4 md:hidden">
          <div className="space-y-3">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`block rounded-lg px-3 py-2 text-sm ${
                  pathname === link.href || pathname.startsWith(`${link.href}/`)
                    ? "bg-primary/10 font-medium text-primary"
                    : "text-foreground"
                }`}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <hr className="border-border" />
            <Link
              href="/profile"
              className="block text-sm text-foreground"
              onClick={() => setOpen(false)}
            >
              Edit Profile
            </Link>
            <button
              className="block text-sm text-rose-600"
              onClick={async () => {
                await logout();
                window.location.href = "/login";
              }}
            >
              Logout
            </button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
