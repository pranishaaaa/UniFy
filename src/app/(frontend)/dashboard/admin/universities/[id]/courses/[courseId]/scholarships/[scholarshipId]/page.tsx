"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { apiFetch } from "@/lib/api";
import { fadeInUp } from "@/lib/motion";

interface ScholarshipDetail {
  id: string;
  courseId: string;
  title: string;
  description: string | null;
  eligibility: string | null;
  amount: string | null;
  createdAt: string;
}

export default function AdminScholarshipDetailPage() {
  const { id, courseId, scholarshipId } = useParams<{
    id: string;
    courseId: string;
    scholarshipId: string;
  }>();
  const router = useRouter();
  const [scholarship, setScholarship] = useState<ScholarshipDetail | null>(
    null,
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!scholarshipId) return;
    apiFetch<ScholarshipDetail>(`/api/scholarships/${scholarshipId}`)
      .then(setScholarship)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [scholarshipId]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    );
  }

  if (!scholarship) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Scholarship Not Found"
          subtitle="This scholarship doesn't exist or the endpoint is not available."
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
            `/dashboard/admin/universities/${id}/courses/${courseId}/scholarships`,
          )
        }
      >
        <ArrowLeft className="mr-1 size-4" /> Back to scholarships
      </Button>

      <PageHeader title={scholarship.title} subtitle="Scholarship details" />

      <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Award className="size-5 text-primary" />
            Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <span className="text-muted-foreground">Title:</span>{" "}
            <span className="font-medium">{scholarship.title}</span>
          </div>
          {scholarship.amount && (
            <div>
              <span className="text-muted-foreground">Amount:</span>{" "}
              <span className="font-medium">
                ${Number(scholarship.amount).toLocaleString()}
              </span>
            </div>
          )}
          {scholarship.eligibility && (
            <div>
              <span className="text-muted-foreground">Eligibility:</span>{" "}
              <span className="font-medium">{scholarship.eligibility}</span>
            </div>
          )}
          {scholarship.description && (
            <div>
              <span className="text-muted-foreground">Description:</span>
              <p className="mt-1 leading-relaxed text-muted-foreground">
                {scholarship.description}
              </p>
            </div>
          )}
          <p className="text-xs text-muted-foreground/70">
            Created{" "}
            {new Date(scholarship.createdAt).toLocaleDateString("en-US", {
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

