"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AdminNav } from "@/components/nav/admin-nav";
import { useAuth } from "@/providers/auth-provider";

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user || user.role !== "Admin") {
      router.replace("/");
    }
  }, [loading, router, user]);

  if (loading || !user || user.role !== "Admin") {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <AdminNav />
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}
