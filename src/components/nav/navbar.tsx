"use client";

import { useAuth } from "@/providers/auth-provider";
import { UserNav } from "@/components/nav/user-nav";
import { AdminNav } from "@/components/nav/admin-nav";
import { UniversityNav } from "@/components/nav/university-nav";

export function Navbar() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return null;

  if (user.role === "Admin") return <AdminNav />;
  if (user.role === "University") return <UniversityNav />;
  return <UserNav />;
}
