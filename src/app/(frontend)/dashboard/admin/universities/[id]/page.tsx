"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import { Building2, BookOpen, FileText, Star, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";

interface UniDetail {
  id: string;
  name: string;
  description?: string;
  location: string;
  isApproved: boolean;
  createdAt: string;
  photos?: string[];
}

export default function AdminUniversityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [uni, setUni] = useState<UniDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    apiFetch<UniDetail>(`/api/universities/${id}`)
      .then(setUni)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-12 w-80" />
      </div>
    );
  }

  if (!uni) {
    return (
      <div className="space-y-6">
        <PageHeader title="University Not Found" subtitle="This university doesn't exist." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={uni.name}
        subtitle="General profile and linked resources."
        badge={<StatusBadge status={uni.isApproved ? "active" : "pending"} />}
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
                <Building2 className="size-5 text-primary" />
                Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="size-3.5" /> {uni.location}
              </div>
              {uni.description ? (
                <p className="leading-relaxed text-muted-foreground">{uni.description}</p>
              ) : null}
              <p className="text-xs text-muted-foreground">
                Created {new Date(uni.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Quick Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href={`/dashboard/admin/universities/${id}/courses`}>
                  <BookOpen className="mr-2 size-4" /> Courses
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href={`/dashboard/admin/universities/${id}/applications`}>
                  <FileText className="mr-2 size-4" /> Applications
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href={`/dashboard/admin/universities/${id}/reviews`}>
                  <Star className="mr-2 size-4" /> Reviews
                </Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
	);
}

