"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu } from "lucide-react";
import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { NavProfileMenu } from "@/components/nav/nav-profile-menu";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/ui/theme-toggle";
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
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/75 backdrop-blur-xl supports-backdrop-filter:bg-background/55">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/dashboard" className="flex items-center gap-3">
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
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            </motion.div>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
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

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label="Open navigation menu"
              >
                <Menu className="size-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[88vw] sm:max-w-sm">
              <SheetHeader>
                <SheetTitle>Navigation</SheetTitle>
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

              <div className="mt-5">
                <Separator />
              </div>

              <div className="mt-4 space-y-2">
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  asChild
                >
                  <Link href="/profile">Edit Profile</Link>
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-destructive hover:text-destructive"
                  onClick={async () => {
                    await logout();
                    window.location.href = "/login";
                  }}
                >
                  Logout
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
