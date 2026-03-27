"use client";

import Image from "next/image";
import { ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LucideIcon, Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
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
  collapsed,
  closeOnNavigate,
}: {
  links: NavItem[];
  collapsed?: boolean;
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
          <motion.div key={link.href} whileHover={{ x: collapsed ? 0 : 2 }}>
            <Link
              href={link.href}
              onClick={closeOnNavigate}
              title={collapsed ? link.label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl text-sm font-medium transition-colors",
                collapsed ? "justify-center px-2 py-2.5" : "px-3 py-2.5",
                active
                  ? "bg-primary/15 text-primary shadow-sm"
                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
              )}
            >
              <Icon className="size-4 shrink-0" />
              <AnimatePresence initial={false}>
                {!collapsed ? (
                  <motion.span
                    key="label"
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden whitespace-nowrap"
                  >
                    {link.label}
                  </motion.span>
                ) : null}
              </AnimatePresence>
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
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 top-16 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-accent/15 blur-3xl" />
      </div>

      <div className="mx-auto flex w-full max-w-[1600px]">
        {/* Collapsible sidebar */}
        <motion.aside
          animate={{ width: collapsed ? 72 : 288 }}
          transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          className="sticky top-0 hidden h-screen shrink-0 border-r border-border/70 bg-card/65 p-4 backdrop-blur-xl lg:block"
        >
          <div className="flex h-full flex-col">
            {/* Logo */}
            <Link
              href={rootHref}
              className={cn(
                "mb-4 flex items-center gap-3 rounded-2xl border border-border/70 bg-background/70 p-3",
                collapsed && "justify-center p-2",
              )}
            >
              <div className="size-10 shrink-0 overflow-hidden rounded-xl border border-border/50 bg-background shadow-md">
                <Image
                  src="/image.png"
                  alt="UniFy logo"
                  width={40}
                  height={40}
                  className="h-full w-full object-cover"
                />
              </div>
              <AnimatePresence initial={false}>
                {!collapsed ? (
                  <motion.div
                    key="brand"
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <p className="whitespace-nowrap text-base font-semibold tracking-tight">
                      UniFy
                    </p>
                    <p className="whitespace-nowrap text-xs text-muted-foreground">
                      {roleLabel}
                    </p>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </Link>

            {/* Collapse toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCollapsed((c) => !c)}
              className="mb-4 self-end text-muted-foreground hover:text-foreground"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <PanelLeftOpen className="size-4" />
              ) : (
                <PanelLeftClose className="size-4" />
              )}
            </Button>

            {/* Navigation links */}
            <SideLinks links={links} collapsed={collapsed} />

            <div className="mt-auto">
              <Separator className="mb-4" />

              <div
                className={cn(
                  "flex items-center rounded-2xl border border-border/70 bg-background/60",
                  collapsed
                    ? "justify-center p-2"
                    : "justify-between gap-2 p-3",
                )}
              >
                <AnimatePresence initial={false}>
                  {!collapsed ? (
                    <motion.div
                      key="user-info"
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                      className="min-w-0 overflow-hidden"
                    >
                      <p className="truncate text-sm font-semibold">
                        {userName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {userEmail}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </motion.aside>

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
