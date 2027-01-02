"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Building2, Globe, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { useAuth } from "@/providers/auth-provider";
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";

interface UniDetail {
  id: string;
  name: string;
  description: string | null;
  location: string;
  photos: string[];
  isApproved: boolean;
  createdAt: string;
}

export default function UniversityDetailsPage() {
  const { user, loading: authLoading } = useAuth();
  const [uni, setUni] = useState<UniDetail | null>(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const uniId = (user as Record<string, unknown>)?.university
    ? ((user as Record<string, unknown>).university as { id: string }).id
    : null;

  useEffect(() => {
    if (!uniId) return;
    apiFetch<UniDetail>(`/api/universities/${uniId}`)
      .then(setUni)
      .catch((e: unknown) =>
        setError(e instanceof Error ? e.message : "Failed to load details"),
      )
      .finally(() => setFetching(false));
  }, [uniId]);

  const loading = authLoading || (Boolean(uniId) && fetching);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-72" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-48 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!uni) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="University Details"
          subtitle={error ?? "No university profile found."}
        />
        {error && (
          <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="University Details"
        subtitle="Profile information shown to students."
        badge={
          <StatusBadge status={uni.isApproved ? "Approved" : "Pending"} />
        }
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid gap-6 md:grid-cols-2"
      >
        <motion.div variants={fadeInUp}>
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Building2 className="size-5 text-primary" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <span className="text-muted-foreground">Name:</span>{" "}
                <span className="font-medium">{uni.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="size-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">Location:</span>{" "}
                <span className="font-medium">{uni.location}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Status:</span>{" "}
                <Badge variant={uni.isApproved ? "default" : "secondary"}>
                  {uni.isApproved ? "Approved" : "Pending Approval"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Registered{" "}
                {new Date(uni.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Globe className="size-5 text-primary" />
                Description & Media
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {uni.description ? (
                <p className="leading-relaxed text-muted-foreground">
                  {uni.description}
                </p>
              ) : (
                <p className="text-muted-foreground/50 italic">
                  No description provided.
                </p>
              )}
              {uni.photos.length > 0 && (
                <div>
                  <span className="text-muted-foreground">Photos:</span>{" "}
                  <Badge variant="outline">{uni.photos.length} uploaded</Badge>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}
