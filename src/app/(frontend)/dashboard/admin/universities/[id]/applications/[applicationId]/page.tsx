"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Calendar,
  FileText,
  Globe,
  GraduationCap,
  Mail,
  Phone,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";

interface ApplicationDetail {
  id: string;
  courseId: string;
  applicantFullName: string | null;
  applicantEmail: string | null;
  applicantPhone: string | null;
  applicantNationality: string | null;
  applicantCurrentEducation: string | null;
  applicantGpa: string | null;
  applicantStatement: string | null;
  status: string;
  applyType: string;
  createdAt: string;
  course: {
    title: string;
    degreeType: string;
    university: { id: string; name: string; userId: string };
  };
}

export default function AdminApplicationReviewPage() {
  const { id, applicationId } = useParams<{
    id: string;
    applicationId: string;
  }>();
  const router = useRouter();
  const [app, setApp] = useState<ApplicationDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!applicationId) return;
    apiFetch<ApplicationDetail>(`/api/applications/${applicationId}`)
      .then(setApp)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [applicationId]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-60 rounded-2xl" />
      </div>
    );
  }

  if (!app) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Application Not Found"
          subtitle="This application doesn't exist or was deleted."
        />
      </div>
    );
  }

  const details = [
    {
      icon: User,
      label: "Full Name",
      value: app.applicantFullName,
    },
    { icon: Mail, label: "Email", value: app.applicantEmail },
    { icon: Phone, label: "Phone", value: app.applicantPhone },
    {
      icon: Globe,
      label: "Nationality",
      value: app.applicantNationality,
    },
    {
      icon: GraduationCap,
      label: "Education",
      value: app.applicantCurrentEducation,
    },
    {
      icon: FileText,
      label: "GPA",
      value: app.applicantGpa,
    },
  ].filter((d) => d.value);

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={() =>
          router.push(`/dashboard/admin/universities/${id}/applications`)
        }
      >
        <ArrowLeft className="mr-1 size-4" /> Back to applications
      </Button>

      <PageHeader
        title="Application Review"
        subtitle={`${app.course.title} • ${app.course.university.name}`}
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
                Applicant Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {details.map((d) => (
                <div key={d.label} className="flex items-start gap-2 text-sm">
                  <d.icon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                  <div>
                    <span className="text-muted-foreground">{d.label}: </span>
                    <span className="font-medium">{d.value}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Calendar className="size-5 text-primary" />
                Submission Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <span className="text-muted-foreground">Course: </span>
                <span className="font-medium">{app.course.title}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Degree: </span>
                <span className="font-medium">{app.course.degreeType}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Apply Type: </span>
                <span className="font-medium">{app.applyType}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Submitted: </span>
                <span className="font-medium">
                  {new Date(app.createdAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {app.applicantStatement && (
          <motion.div variants={fadeInUp} className="md:col-span-2">
            <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg">Personal Statement</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                  {app.applicantStatement}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

