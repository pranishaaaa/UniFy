"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowLeft,
  BookOpen,
  Code2,
  Layers,
  Hash,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/shared/empty-state";
import { apiFetch } from "@/lib/api";
import { fadeInUp, fadeInLeft, staggerContainer } from "@/lib/motion";

type Module = {
  id: string;
  courseId: string;
  title: string;
  code: string;
  description?: string | null;
  credits: number;
  semester: number;
  createdAt: string;
};

function ModuleDetailSkeleton() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <Skeleton className="mb-4 h-5 w-24" />
      <Skeleton className="mb-2 h-10 w-3/4" />
      <Skeleton className="mb-8 h-4 w-1/2" />
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
      <Skeleton className="mt-6 h-40 rounded-xl" />
    </div>
  );
}

export default function ModuleDetailPage() {
  const params = useParams<{
    id: string;
    courseId: string;
    moduleId: string;
  }>();
  const router = useRouter();
  const [mod, setMod] = useState<Module | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!params?.moduleId) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await apiFetch<Module>(`/api/modules/${params.moduleId}`);
        if (!cancelled) setMod(data);
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params?.moduleId]);

  if (loading) return <ModuleDetailSkeleton />;
  if (error || !mod) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <EmptyState
          icon={BookOpen}
          title="Module not found"
          description="The module you're looking for doesn't exist or has been removed."
          action={
            <Button variant="outline" onClick={() => router.back()}>
              Go Back
            </Button>
          }
        />
      </div>
    );
  }

  const infoCards = [
    {
      icon: Layers,
      label: "Credits",
      value: mod.credits.toString(),
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      icon: Calendar,
      label: "Semester",
      value: `Semester ${mod.semester}`,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      icon: Hash,
      label: "Code",
      value: mod.code,
      color: "text-primary",
      bg: "bg-primary/10",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      {/* Back */}
      <motion.div variants={fadeInLeft} initial="hidden" animate="visible">
        <Button
          variant="ghost"
          size="sm"
          className="mb-4 gap-1.5 text-muted-foreground"
          onClick={() => router.back()}
        >
          <ArrowLeft className="size-4" />
          Back to Modules
        </Button>
      </motion.div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Title */}
        <motion.div variants={fadeInUp}>
          <Badge variant="outline" className="mb-3 gap-1 tabular-nums text-xs">
            <Code2 className="size-3" />
            {mod.code}
          </Badge>
          <h1 className="text-3xl font-semibold tracking-tight">
            {mod.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Semester {mod.semester} &middot; {mod.credits} credits
          </p>
        </motion.div>

        {/* Info cards */}
        <motion.div
          variants={staggerContainer}
          className="grid gap-4 sm:grid-cols-3"
        >
          {infoCards.map((card) => (
            <motion.div key={card.label} variants={fadeInUp}>
              <Card className="border-border bg-card">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className={`rounded-xl p-2.5 ${card.bg} ${card.color}`}>
                    <card.icon className="size-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">
                      {card.label}
                    </p>
                    <p className="text-lg font-semibold tracking-tight">
                      {card.value}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Description */}
        <motion.div variants={fadeInUp}>
          <Card className="border-border bg-card">
            <CardContent className="p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
                  <BookOpen className="size-5" />
                </div>
                <h2 className="text-lg font-semibold">Description</h2>
              </div>
              <Separator className="mb-4" />
              <p className="leading-relaxed text-muted-foreground">
                {mod.description ??
                  "No detailed description has been provided for this module yet. Contact the university for more information about the curriculum, assessment methods, and reading materials."}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}
