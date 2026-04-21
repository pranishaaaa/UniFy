"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { BarChart3, Building2, ShieldCheck, Users } from "lucide-react";
import { DashboardShell } from "@/components/nav/dashboard-shell";
import { useAuth } from "@/providers/auth-provider";

const links = [
  { href: "/dashboard/admin", label: "Overview", icon: BarChart3 },
  {
    href: "/dashboard/admin/universities",
    label: "Universities",
    icon: Building2,
  },
  { href: "/dashboard/admin/users", label: "Users", icon: Users },
  { href: "/dashboard/admin/reports", label: "Reports", icon: ShieldCheck },
];

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { user, loading, logout } = useAuth();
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
    <DashboardShell
      userName={user.username || "Admin"}
      userEmail={user.email || "admin@unify.com"}
      roleLabel="Admin Console"
      rootHref="/dashboard/admin"
      links={links}
      profileItems={[
        { label: "Account Settings", href: "/dashboard/admin/settings" },
        {
          label: "Logout", 
          destructive: true,
          onClick: async () => {
            await logout();
            window.location.href = "/login";
          },
        },
      ]}
    >
      {children}
    </DashboardShell>
  );
}
