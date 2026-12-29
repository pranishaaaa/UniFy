"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2 } from "lucide-react";
import { motion } from "motion/react";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { fadeInUp } from "@/lib/motion";

interface University {
  id: string;
  name: string;
  location: string;
  isApproved: boolean;
  createdAt: string;
}

export default function AdminUniversitiesPage() {
  const [universities, setUniversities] = useState<University[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<University[]>("/api/universities")
      .then(setUniversities)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-72" />
        <Skeleton className="h-96 rounded-xl" />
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
      <PageHeader
        title="Manage Universities"
        subtitle="Inspect, edit, and moderate institutions."
        actions={
          <Badge variant="secondary" className="text-sm">
            {universities.length} universities
          </Badge>
        }
      />

      {universities.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No universities"
          description="No universities have been registered yet."
        />
      ) : (
        <DataTable
          data={universities}
          columns={[
            { key: "name", header: "Name" },
            { key: "location", header: "Country" },
            {
              key: "isApproved",
              header: "Status",
              render: (row) => (
                <StatusBadge status={row.isApproved ? "Approved" : "Pending"} />
              ),
            },
            {
              key: "createdAt",
              header: "Registered",
              render: (row) =>
                new Date(row.createdAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                }),
            },
            {
              key: "actions",
              header: "",
              render: (row) => (
                <Link
                  className="text-sm font-medium text-primary hover:underline"
                  href={`/dashboard/admin/universities/${row.id}`}
                >
                  View
                </Link>
              ),
            },
          ]}
        />
      )}
    </motion.div>
  );
}
