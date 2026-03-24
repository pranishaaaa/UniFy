"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { UniversityNav } from "@/components/nav/university-nav";
import { useAuth } from "@/providers/auth-provider";

export default function UniversityDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user || user.role !== "University") {
      router.replace("/");
    }
  }, [loading, router, user]);

  if (loading || !user || user.role !== "University") {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <UniversityNav />
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}
