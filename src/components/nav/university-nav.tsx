"use client";

import Image from "next/image";
import Link from "next/link";
import { Bell, Menu, Building2 } from "lucide-react";
import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { NavProfileMenu } from "@/components/nav/nav-profile-menu";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const links = [
  { href: "/dashboard/university", label: "Dashboard" },
  { href: "/dashboard/university/courses", label: "Courses" },
  { href: "/dashboard/university/applications", label: "Applications" },
  { href: "/dashboard/university/reviews", label: "Reviews" },
  { href: "/chat", label: "Chats" },
  { href: "/dashboard/university/details", label: "Details" },
];

export function UniversityNav() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/75 backdrop-blur-xl supports-backdrop-filter:bg-background/55">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/dashboard/university" className="flex items-center gap-3">
          <div className="size-9 overflow-hidden rounded-xl border border-border/50 bg-background shadow-md">
            <Image
              src="/image.png"
              alt="UniFy logo"
              width={36}
              height={36}
              className="h-full w-full object-cover"
            />
          </div>
          <span className="text-lg font-semibold tracking-tight">UniFy</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-xs font-semibold text-accent">
            <Building2 className="size-3" /> {user?.username || "University"}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <motion.div
              key={link.href}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
            >
              <Link
                href={link.href}
                className={`rounded-full px-3 py-2 text-sm font-medium transition-colors ${
                  pathname === link.href || pathname.startsWith(`${link.href}/`)
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            </motion.div>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          <Button
            variant="outline"
            size="icon"
            aria-label="Notifications"
            className="border-border/60"
          >
            <Bell className="size-4" />
          </Button>
          <NavProfileMenu
            name={user?.username || "University Admin"}
            email={user?.email || "university@unify.com"}
            items={[
              {
                label: "University Profile",
                href: "/dashboard/university/details",
              },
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

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Open menu">
                <Menu className="size-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[88vw] sm:max-w-sm">
              <SheetHeader>
                <SheetTitle>University Menu</SheetTitle>
              </SheetHeader>
              <div className="mt-6 space-y-1">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`block rounded-lg px-3 py-2.5 text-sm ${
                      pathname === link.href ||
                      pathname.startsWith(`${link.href}/`)
                        ? "bg-primary/15 font-medium text-primary"
                        : "text-foreground"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
