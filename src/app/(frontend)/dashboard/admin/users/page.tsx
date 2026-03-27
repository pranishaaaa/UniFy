"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface UserRow {
  id: string;
  username: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  [key: string]: unknown;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await apiFetch<UserRow[]>("/api/users");
        setUsers(data);
      } catch {
        /* ignore */
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-72" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        subtitle="Search users and apply account actions."
        badge={
          <Badge variant="secondary">{users.length} users</Badge>
        }
      />

      {users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Users who register will appear here."
        />
      ) : (
        <DataTable
          data={users as unknown as Record<string, unknown>[]}
          columns={[
            {
              key: "username",
              header: "Username",
              render: (row) => (
                <span className="font-medium">{String(row.username)}</span>
              ),
            },
            { key: "email", header: "Email" },
            {
              key: "role",
              header: "Role",
              render: (row) => (
                <Badge variant="outline" className="capitalize text-[10px]">
                  {String(row.role)}
                </Badge>
              ),
            },
            {
              key: "createdAt",
              header: "Member Since",
              render: (row) => {
                const u = row as unknown as UserRow;
                return (
                  <span className="text-muted-foreground">
                    {new Date(u.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                );
              },
            },
            {
              key: "isActive",
              header: "Status",
              render: (row) => (
                <StatusBadge status={row.isActive ? "active" : "inactive"} />
              ),
            },
            {
              key: "view",
              header: "",
              render: (row) => (
                <Link
                  href={`/dashboard/admin/users/${row.id}`}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Profile →
                </Link>
              ),
            },
          ]}
        />
      )}
    </div>
  );
}
