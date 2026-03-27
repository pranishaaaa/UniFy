"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { BarChart3, PieChart, TrendingUp, Users } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";

const reportCards = [
  {
    title: "Applications by Month",
    description: "Submissions trend over the last 6 months.",
    icon: TrendingUp,
    color: "from-primary/20 to-primary/5",
  },
  {
    title: "Applications by Status",
    description: "Breakdown of accepted, pending, and rejected applications.",
    icon: PieChart,
    color: "from-accent/20 to-accent/5",
  },
  {
    title: "Top Universities",
    description: "Institutions ranked by total application volume.",
    icon: BarChart3,
    color: "from-success/20 to-success/5",
  },
  {
    title: "User Registrations",
    description: "New user sign-ups by month.",
    icon: Users,
    color: "from-warning/20 to-warning/5",
  },
];

interface Stats {
  universities: number;
  users: number;
  applications: number;
}

export default function AdminReportsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [unis, users, apps] = await Promise.all([
          apiFetch<unknown[]>("/api/universities").catch(() => []),
          apiFetch<unknown[]>("/api/users").catch(() => []),
          apiFetch<unknown[]>("/api/applications").catch(() => []),
        ]);
        setStats({
          universities: unis.length,
          users: users.length,
          applications: apps.length,
        });
      } catch {
        /* ignore */
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-80" />
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle={
          stats
            ? `Across ${stats.universities} universities, ${stats.users} users, and ${stats.applications} applications.`
            : "Platform-wide insights and trends."
        }
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid gap-4 md:grid-cols-2"
      >
        {reportCards.map((report) => (
          <motion.div key={report.title} variants={fadeInUp}>
            <Card className="group overflow-hidden border-border/60 bg-card/80 backdrop-blur-sm transition-shadow hover:shadow-lg hover:shadow-primary/5">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <span
                    className={`rounded-xl bg-linear-to-br ${report.color} p-2`}
                  >
                    <report.icon className="size-4" />
                  </span>
                  {report.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="mb-4 text-sm text-muted-foreground">
                  {report.description}
                </p>
                <div className="flex h-40 items-center justify-center rounded-xl bg-muted/50 text-sm text-muted-foreground">
                  Chart coming soon
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
