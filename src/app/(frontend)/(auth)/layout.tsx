"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";

export default function AuthLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) return;

    if (user.role === "Admin") {
      router.replace("/dashboard/admin");
    } else if (user.role === "University") {
      router.replace("/dashboard/university");
    } else {
      router.replace("/dashboard");
    }
  }, [loading, router, user]);

  if (loading) return null;
  if (user) return null;

  return <>{children}</>;
}
