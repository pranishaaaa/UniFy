"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { BookOpen, Code, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { apiFetch } from "@/lib/api";
import { fadeInUp } from "@/lib/motion";

interface ModuleDetail {
  id: string;
  title: string;
  code: string;
  description: string | null;
  credits: number;
  semester: number;
  createdAt: string;
}

export default function UniversityModuleEditPage() {
  const { moduleId } = useParams<{ moduleId: string }>();
  const router = useRouter();
  const [mod, setMod] = useState<ModuleDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<ModuleDetail>(`/api/modules/${moduleId}`)
      .then(setMod)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [moduleId]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }

  if (!mod) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Module Not Found"
          subtitle="This module may have been removed."
        />
        <Button variant="outline" onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Module Detail"
        subtitle={mod.title}
        badge={<Badge variant="outline">{mod.code}</Badge>}
      />

      <motion.div variants={fadeInUp} initial="hidden" animate="visible">
        <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BookOpen className="size-5 text-primary" />
              Module Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <Code className="size-3.5 text-muted-foreground" />
              <span className="text-muted-foreground">Code:</span>{" "}
              <Badge variant="outline">{mod.code}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <Layers className="size-3.5 text-muted-foreground" />
              <span className="text-muted-foreground">Credits:</span>{" "}
              <span className="font-medium">{mod.credits}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Semester:</span>{" "}
              <Badge variant="secondary">Semester {mod.semester}</Badge>
            </div>
            {mod.description ? (
              <div>
                <span className="text-muted-foreground">Description:</span>
                <p className="mt-1 leading-relaxed text-muted-foreground">
                  {mod.description}
                </p>
              </div>
            ) : (
              <p className="text-muted-foreground/50 italic">
                No description provided.
              </p>
            )}
            <p className="text-xs text-muted-foreground/60">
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
    </div>
  );
}

