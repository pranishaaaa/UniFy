"use client";

import Link from "next/link";
import { TopNav } from "@/components/nav/top-nav";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/universities", label: "Universities" },
  { href: "/destinations", label: "Destinations" },
  { href: "/features", label: "Features" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function GuestNav() {
  return (
    <TopNav
      homeHref="/"
      links={links}
      actions={
        <>
          <Button variant="ghost" asChild>
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild>
            <Link href="/register">Create account</Link>
          </Button>
        </>
      }
      mobileFooter={
        <div className="grid gap-2">
          <Button asChild>
            <Link href="/register">Create account</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/login">Sign in</Link>
          </Button>
        </div>
      }
    />
  );
}
