"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { apiFetch } from "@/lib/api";
import { fadeInUp } from "@/lib/motion";

interface ModuleDetail {
  id: string;
  courseId: string;
  title: string;
  code: string;
  description: string | null;
  credits: number;
  semester: number;
  createdAt: string;
}

export default function AdminModuleDetailPage() {
  const { id, courseId, moduleId } = useParams<{
    id: string;
    courseId: string;
    moduleId: string;
  }>();
  const router = useRouter();
  const [mod, setMod] = useState<ModuleDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!moduleId) return;
    apiFetch<ModuleDetail>(`/api/modules/${moduleId}`)
      .then(setMod)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [moduleId]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    );
  }

  if (!mod) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Module Not Found"
          subtitle="This module doesn't exist."
        />
      </div>
    );
  }

  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <Button
        variant="ghost"
        size="sm"
        onClick={() =>
          router.push(
            `/dashboard/admin/universities/${id}/courses/${courseId}/modules`,
          )
        }
      >
        <ArrowLeft className="mr-1 size-4" /> Back to modules
      </Button>

      <PageHeader
        title={mod.title}
        subtitle={`Module code: ${mod.code}`}
        badge={
          <Badge variant="secondary">
            Semester {mod.semester} • {mod.credits} credits
          </Badge>
        }
      />

      <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Layers className="size-5 text-primary" />
            Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <span className="text-muted-foreground">Title:</span>{" "}
            <span className="font-medium">{mod.title}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Code:</span>{" "}
            <span className="font-medium">{mod.code}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Credits:</span>{" "}
            <span className="font-medium">{mod.credits}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Semester:</span>{" "}
            <span className="font-medium">{mod.semester}</span>
          </div>
          {mod.description && (
            <div>
              <span className="text-muted-foreground">Description:</span>
              <p className="mt-1 leading-relaxed text-muted-foreground">
                {mod.description}
              </p>
            </div>
          )}
          <p className="text-xs text-muted-foreground/70">
            Created{" "}
            {new Date(mod.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

