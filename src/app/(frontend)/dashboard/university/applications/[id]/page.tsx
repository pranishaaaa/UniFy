"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  FileText,
  GraduationCap,
  Mail,
  Phone,
  User,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";

interface ApplicationDetail {
  id: string;
  applicantFullName: string | null;
  applicantEmail: string | null;
  applicantPhone: string | null;
  applicantNationality: string | null;
  applicantCurrentEducation: string | null;
  applicantGpa: number | null;
  applicantStatement: string | null;
  applicantDocuments: string[];
  status: string;
  applyType: string;
  createdAt: string;
  course: {
    title: string;
    degreeType: string;
    university: { id: string; name: string };
  };
}

export default function UniversityApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [app, setApp] = useState<ApplicationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<ApplicationDetail>(`/api/applications/${id}`)
      .then(setApp)
      .catch((e: unknown) =>
        setError(
          e instanceof Error ? e.message : "Failed to load application",
        ),
      )
      .finally(() => setLoading(false));
  }, [id]);

  async function updateStatus(status: string) {
    setUpdating(true);
    try {
      await apiFetch(`/api/applications/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      setApp((prev) => (prev ? { ...prev, status } : prev));
    } catch {
      /* ignore */
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-5 w-48" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!app) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Application Not Found"
          subtitle={error ?? "The application may have been deleted."}
        />
        {error && (
          <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        <Button variant="outline" onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Application Detail"
        subtitle={`${app.course.title} · ${app.course.degreeType}`}
        badge={<StatusBadge status={app.status} />}
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid gap-6 md:grid-cols-2"
      >
        <motion.div variants={fadeInUp}>
          <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="size-5 text-primary" />
                Applicant Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <User className="size-3.5 text-muted-foreground" />
                <span className="font-medium">
                  {app.applicantFullName ?? "Not provided"}
                </span>
              </div>
              {app.applicantEmail && (
                <div className="flex items-center gap-2">
                  <Mail className="size-3.5 text-muted-foreground" />
                  <span>{app.applicantEmail}</span>
                </div>
              )}
              {app.applicantPhone && (
                <div className="flex items-center gap-2">
                  <Phone className="size-3.5 text-muted-foreground" />
                  <span>{app.applicantPhone}</span>
                </div>
              )}
              {app.applicantNationality && (
                <div className="flex items-center gap-2">
                  <Globe className="size-3.5 text-muted-foreground" />
                  <span>{app.applicantNationality}</span>
                </div>
              )}
              {app.applicantCurrentEducation && (
                <div className="flex items-center gap-2">
                  <GraduationCap className="size-3.5 text-muted-foreground" />
                  <span>{app.applicantCurrentEducation}</span>
                </div>
              )}
              {app.applicantGpa != null && (
                <div>
                  <span className="text-muted-foreground">GPA:</span>{" "}
                  <Badge variant="outline">{app.applicantGpa}</Badge>
                </div>
              )}
              <div>
                <span className="text-muted-foreground">Type:</span>{" "}
                <Badge variant="secondary">{app.applyType}</Badge>
              </div>
              <p className="text-xs text-muted-foreground/60">
                Applied{" "}
                {new Date(app.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="size-5 text-primary" />
                Statement & Documents
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {app.applicantStatement ? (
                <p className="leading-relaxed text-muted-foreground">
                  {app.applicantStatement}
                </p>
              ) : (
                <p className="text-muted-foreground/50 italic">
                  No personal statement provided.
                </p>
              )}
              {app.applicantDocuments.length > 0 && (
                <div>
                  <span className="text-muted-foreground">Documents:</span>{" "}
                  <Badge variant="outline">
                    {app.applicantDocuments.length} file
                    {app.applicantDocuments.length !== 1 ? "s" : ""}
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {app.status === "Pending" && (
        <motion.div variants={fadeInUp} initial="hidden" animate="visible">
          <div className="flex gap-2">
            <Button
              className="bg-emerald-600 text-white hover:bg-emerald-700"
              disabled={updating}
              onClick={() => updateStatus("Accepted")}
            >
              Accept
            </Button>
            <Button
              variant="destructive"
              disabled={updating}
              onClick={() => updateStatus("Rejected")}
            >
              Reject
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
