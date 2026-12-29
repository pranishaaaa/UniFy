"use client";

import { ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LucideIcon, Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/shared/logo";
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
          pathname === link.href ||
          // The overview is the parent of every other route, so match it exactly.
          (link !== links[0] && pathname.startsWith(`${link.href}/`));
        const Icon = link.icon;

        return (
          <div key={link.href}>
            <Link
              href={link.href}
              onClick={closeOnNavigate}
              title={collapsed ? link.label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg text-sm font-medium transition-colors",
                collapsed ? "justify-center px-2 py-2.5" : "px-3 py-2.5",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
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
          </div>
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
      <div className="flex w-full">
        {/* Collapsible sidebar */}
        <motion.aside
          animate={{ width: collapsed ? 72 : 256 }}
          transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          className="sticky top-0 hidden h-screen shrink-0 border-r bg-sidebar p-4 lg:block"
        >
          <div className="flex h-full flex-col">
            {/* Logo */}
            <Link
              href={rootHref}
              className={cn(
                "mb-4 flex h-10 items-center gap-3 rounded-lg px-2",
                collapsed && "justify-center px-0",
              )}
            >
              <Logo showName={false} />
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
                    <p className="whitespace-nowrap text-base font-bold leading-tight tracking-tight">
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
                  "flex items-center",
                  collapsed ? "justify-center" : "justify-between gap-2 px-2",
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

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b bg-background lg:hidden">
            <div className="flex h-16 items-center justify-between px-4 sm:px-6">
              <Link href={rootHref} aria-label="UniFy home">
                <Logo />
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

          <div className="flex items-center justify-end gap-2 px-4 pt-4 sm:px-6 lg:px-8">
            <NavProfileMenu
              name={userName}
              email={userEmail}
              items={profileItems}
            />
          </div>

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
