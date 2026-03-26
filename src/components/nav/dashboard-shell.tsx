"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LucideIcon, Menu } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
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

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

type DashboardShellProps = {
  children: ReactNode;
  userName: string;
  userEmail: string;
  roleLabel: string;
  rootHref: string;
  links: NavItem[];
  profileItems: {
    label: string;
    href?: string;
    onClick?: () => Promise<void> | void;
    destructive?: boolean;
  }[];
};

function SideLinks({
  links,
  closeOnNavigate,
}: {
  links: NavItem[];
  closeOnNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav className="space-y-1">
      {links.map((link) => {
        const active =
          pathname === link.href || pathname.startsWith(`${link.href}/`);
        const Icon = link.icon;

        return (
          <motion.div key={link.href} whileHover={{ x: 2 }}>
            <Link
              href={link.href}
              onClick={closeOnNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/15 text-primary shadow-sm"
                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
              )}
            >
              <Icon className="size-4" />
              {link.label}
            </Link>
          </motion.div>
        );
      })}
    </nav>
  );
}

export function DashboardShell({
  children,
  userName,
  userEmail,
  roleLabel,
  rootHref,
  links,
  profileItems,
}: DashboardShellProps) {
  return (
    <div className="min-h-screen bg-background">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 top-16 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-accent/15 blur-3xl" />
      </div>

      <div className="mx-auto flex w-full max-w-[1600px]">
        <aside className="sticky top-0 hidden h-screen w-72 border-r border-border/70 bg-card/65 p-4 backdrop-blur-xl lg:block">
          <Link
            href={rootHref}
            className="mb-6 flex items-center gap-3 rounded-2xl border border-border/70 bg-background/70 p-3"
          >
            <div className="grid size-10 place-items-center rounded-xl bg-linear-to-br from-primary/90 to-accent/90 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30">
              UF
            </div>
            <div>
              <p className="text-base font-semibold tracking-tight">UniFy</p>
              <p className="text-xs text-muted-foreground">{roleLabel}</p>
            </div>
          </Link>

          <SideLinks links={links} />

          <div className="mt-6">
            <Separator />
          </div>

          <div className="mt-6 flex items-center justify-between rounded-2xl border border-border/70 bg-background/60 p-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{userName}</p>
              <p className="truncate text-xs text-muted-foreground">
                {userEmail}
              </p>
            </div>
            <ThemeToggle />
          </div>
        </aside>

        <div className="flex min-h-screen flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-border/70 bg-background/75 backdrop-blur-xl lg:hidden">
            <div className="flex h-16 items-center justify-between px-4 sm:px-6">
              <Link
                href={rootHref}
                className="text-lg font-semibold tracking-tight"
              >
                UniFy
              </Link>
              <div className="flex items-center gap-2">
                <ThemeToggle />
                <Sheet>
                  <SheetTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Open dashboard menu"
                    >
                      <Menu className="size-4" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[88vw] sm:max-w-sm">
                    <SheetHeader>
                      <SheetTitle>{roleLabel}</SheetTitle>
                    </SheetHeader>
                    <div className="mt-5">
                      <SideLinks links={links} />
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </div>
          </header>

          <div className="flex items-center justify-end gap-2 px-4 pb-0 pt-4 sm:px-6 lg:px-8">
            <NavProfileMenu
              name={userName}
              email={userEmail}
              items={profileItems}
            />
          </div>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
