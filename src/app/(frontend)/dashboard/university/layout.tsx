"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  ChartColumnBig,
  Files,
  GraduationCap,
  MessageCircle,
  MessageSquareQuote,
} from "lucide-react";
import { DashboardShell } from "@/components/nav/dashboard-shell";
import { useAuth } from "@/providers/auth-provider";

const links = [
  { href: "/dashboard/university", label: "Dashboard", icon: ChartColumnBig },
  {
    href: "/dashboard/university/courses",
    label: "Courses",
    icon: GraduationCap,
  },
  {
    href: "/dashboard/university/applications",
    label: "Applications",
    icon: Files,
  },
  {
    href: "/dashboard/university/reviews",
    label: "Reviews",
    icon: MessageSquareQuote,
  },
  { href: "/chat", label: "Chats", icon: MessageCircle },
  { href: "/dashboard/university/details", label: "Details", icon: Building2 },
];

export default function UniversityDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { user, loading, logout } = useAuth();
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
    <DashboardShell
      userName={user.username || "University"}
      userEmail={user.email || "university@unify.com"}
      roleLabel="University Dashboard"
      rootHref="/dashboard/university"
      links={links}
      profileItems={[
        { label: "University Profile", href: "/dashboard/university/details" },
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
