"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Calendar,
  GraduationCap,
  MapPin,
  Zap,
  AlertCircle,
  User,
  Mail,
  Phone,
  Globe,
  FileText,
} from "lucide-react";
import { ApplicationStatusTimeline } from "@/components/cards/application-status-timeline";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";

interface ApplicationDetail {
  id: string;
  status: string;
  applyType: string;
  applicantFullName?: string;
  applicantEmail?: string;
  applicantPhone?: string;
  applicantNationality?: string;
  applicantCurrentEducation?: string;
  applicantGpa?: string;
  applicantStatement?: string;
  applicantDocuments?: string[];
  createdAt: string;
  updatedAt?: string;
  course: {
    title: string;
    degreeType: string;
    university: { id: string; name: string };
  };
}

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof User;
  label: string;
  value?: string | null;
}) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

export default function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [application, setApplication] = useState<ApplicationDetail | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await apiFetch<ApplicationDetail>(
          `/api/applications/${id}`,
        );
        setApplication(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Application not found");
      } finally {
        setLoading(false);
      }
    }
    if (id) load();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-8">
        <Skeleton className="mb-2 h-9 w-72" />
        <Skeleton className="mb-8 h-5 w-48" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-8">
        <EmptyState
          icon={AlertCircle}
          title="Application not found"
          description={error ?? "We couldn't find this application."}
          action={
            <Button asChild variant="outline">
              <Link href="/profile/applications">← Back to Applications</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const universityName = application.course?.university?.name ?? "University";
  const courseTitle = application.course?.title ?? "Course";
  const appliedDate = new Date(application.createdAt).toLocaleDateString(
    "en-US",
    { year: "numeric", month: "long", day: "numeric" },
  );

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2">
        <Link href="/profile/applications">
          <ArrowLeft className="mr-1 size-4" />
          Back to Applications
        </Link>
      </Button>

      <PageHeader
        title={`${universityName} · ${courseTitle}`}
        subtitle={`Applied on ${appliedDate}`}
        badge={
          <div className="flex items-center gap-2">
            <StatusBadge status={application.status} />
            {application.applyType === "Quick" ? (
              <Badge variant="default" className="text-[10px]">
                <Zap className="mr-1 size-3" />
                Quick Apply
              </Badge>
            ) : null}
          </div>
        }
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid gap-6 md:grid-cols-2"
      >
        {/* Status & Timeline */}
        <motion.div variants={fadeInUp}>
          <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Calendar className="size-5 text-primary" />
                Application Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ApplicationStatusTimeline status={application.status} />
              {application.updatedAt ? (
                <p className="mt-4 text-xs text-muted-foreground">
                  Last updated{" "}
                  {new Date(application.updatedAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              ) : null}
            </CardContent>
          </Card>
        </motion.div>

        {/* Applicant Info */}
        <motion.div variants={fadeInUp}>
          <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="size-5 text-primary" />
                Applicant Details
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <DetailItem
                icon={User}
                label="Full Name"
                value={application.applicantFullName}
              />
              <DetailItem
                icon={Mail}
                label="Email"
                value={application.applicantEmail}
              />
              <DetailItem
                icon={Phone}
                label="Phone"
                value={application.applicantPhone}
              />
              <DetailItem
                icon={Globe}
                label="Nationality"
                value={application.applicantNationality}
              />
              <DetailItem
                icon={GraduationCap}
                label="Current Education"
                value={application.applicantCurrentEducation}
              />
              <DetailItem
                icon={MapPin}
                label="GPA"
                value={application.applicantGpa}
              />
            </CardContent>
          </Card>
        </motion.div>

        {/* Personal Statement */}
        {application.applicantStatement ? (
          <motion.div variants={fadeInUp} className="md:col-span-2">
            <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileText className="size-5 text-primary" />
                  Personal Statement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                  {application.applicantStatement}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ) : null}

        {/* Documents */}
        {application.applicantDocuments &&
        application.applicantDocuments.length > 0 ? (
          <motion.div variants={fadeInUp} className="md:col-span-2">
            <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileText className="size-5 text-primary" />
                  Uploaded Documents
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {application.applicantDocuments.map((doc, i) => (
                    <Badge key={i} variant="outline" className="py-1.5">
                      {doc}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : null}
      </motion.div>
    </div>
  );
}
