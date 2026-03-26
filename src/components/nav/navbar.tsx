"use client";

import { useAuth } from "@/providers/auth-provider";
import { GuestNav } from "@/components/nav/guest-nav";
import { UserNav } from "@/components/nav/user-nav";

export function Navbar() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <GuestNav />;

  if (user.role === "Student") return <UserNav />;
  return <UserNav />;
}
