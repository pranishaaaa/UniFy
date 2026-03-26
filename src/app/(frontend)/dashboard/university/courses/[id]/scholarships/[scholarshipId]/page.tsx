"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Award, DollarSign, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { apiFetch } from "@/lib/api";
import { fadeInUp } from "@/lib/motion";

interface ScholarshipDetail {
  id: string;
  title: string;
  description: string | null;
  eligibility: string | null;
  amount: number | null;
  createdAt: string;
}

export default function UniversityScholarshipEditPage() {
  const { scholarshipId } = useParams<{ scholarshipId: string }>();
  const router = useRouter();
  const [scholarship, setScholarship] = useState<ScholarshipDetail | null>(
    null,
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<ScholarshipDetail>(`/api/scholarships/${scholarshipId}`)
      .then(setScholarship)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [scholarshipId]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }

  if (!scholarship) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Scholarship Not Found"
          subtitle="This scholarship may not be available yet."
        />
        <Button variant="outline" onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Scholarship Detail" subtitle={scholarship.title} />

      <motion.div variants={fadeInUp} initial="hidden" animate="visible">
        <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Award className="size-5 text-primary" />
              Scholarship Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {scholarship.amount != null && (
              <div className="flex items-center gap-2">
                <DollarSign className="size-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">Amount:</span>{" "}
                <Badge variant="secondary">
                  €{scholarship.amount.toLocaleString()}
                </Badge>
              </div>
            )}
            {scholarship.eligibility && (
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">Eligibility:</span>{" "}
                <span className="font-medium">{scholarship.eligibility}</span>
              </div>
            )}
            {scholarship.description ? (
              <div>
                <span className="text-muted-foreground">Description:</span>
                <p className="mt-1 leading-relaxed text-muted-foreground">
                  {scholarship.description}
                </p>
              </div>
            ) : (
              <p className="text-muted-foreground/50 italic">
                No description provided.
              </p>
            )}
            <p className="text-xs text-muted-foreground/60">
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
    </div>
  );
}

