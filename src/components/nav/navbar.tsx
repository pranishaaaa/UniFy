"use client";

import { useAuth } from "@/providers/auth-provider";
import { GuestNav } from "@/components/nav/guest-nav";
import { UserNav } from "@/components/nav/user-nav";

export function Navbar() {
  const { user, loading } = useAuth();

  // Hold the bar's height so the page doesn't jump once the session is known.
  if (loading) return <div className="h-16 border-b" />;
  if (!user) return <GuestNav />;

  if (user.role === "Student") return <UserNav />;
  return <UserNav />;
}
