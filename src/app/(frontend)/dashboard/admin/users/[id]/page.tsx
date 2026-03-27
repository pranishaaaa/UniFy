"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Shield,
  Calendar,
  Heart,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";

interface UserDetail {
  id: string;
  username: string;
  email: string;
  phone?: string | null;
  avatar?: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string | null;
  studentProfile?: {
    firstName: string;
    lastName: string;
    bio?: string | null;
    dateOfBirth: string;
  } | null;
  university?: {
    id: string;
    name: string;
    location: string;
    isApproved: boolean;
  } | null;
}

function InfoItem({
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

export default function AdminUserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await apiFetch<UserDetail>(`/api/users/${id}`);
        setUser(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : "User not found");
      } finally {
        setLoading(false);
      }
    }
    if (id) load();
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-64" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="User not found"
        description={error ?? "Could not load user details."}
        action={
          <Button asChild variant="outline">
            <Link href="/dashboard/admin/users">← Back to Users</Link>
          </Button>
        }
      />
    );
  }

  const fullName = user.studentProfile
    ? `${user.studentProfile.firstName} ${user.studentProfile.lastName}`
    : (user.university?.name ?? user.username);

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href="/dashboard/admin/users">
          <ArrowLeft className="mr-1 size-4" />
          Back to Users
        </Link>
      </Button>

      <PageHeader
        title={fullName}
        subtitle={`Account ID: ${user.id}`}
        badge={
          <div className="flex items-center gap-2">
            <StatusBadge status={user.isActive ? "active" : "inactive"} />
            <Badge variant="outline" className="capitalize">
              <Shield className="mr-1 size-3" />
              {user.role}
            </Badge>
          </div>
        }
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid gap-6 md:grid-cols-2"
      >
        {/* Account Info */}
        <motion.div variants={fadeInUp}>
          <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="size-5 text-primary" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <InfoItem icon={User} label="Username" value={user.username} />
              <InfoItem icon={Mail} label="Email" value={user.email} />
              <InfoItem icon={Phone} label="Phone" value={user.phone} />
              <InfoItem
                icon={Calendar}
                label="Joined"
                value={new Date(user.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              />
            </CardContent>
          </Card>
        </motion.div>

        {/* Profile Details */}
        <motion.div variants={fadeInUp}>
          <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Shield className="size-5 text-primary" />
                {user.role === "Student"
                  ? "Student Profile"
                  : user.role === "University"
                    ? "University Profile"
                    : "Role Details"}
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              {user.studentProfile ? (
                <>
                  <InfoItem
                    icon={User}
                    label="Full Name"
                    value={`${user.studentProfile.firstName} ${user.studentProfile.lastName}`}
                  />
                  <InfoItem
                    icon={Calendar}
                    label="Date of Birth"
                    value={new Date(
                      user.studentProfile.dateOfBirth,
                    ).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  />
                  {user.studentProfile.bio ? (
                    <div>
                      <p className="text-xs text-muted-foreground">Bio</p>
                      <p className="mt-1 text-sm">{user.studentProfile.bio}</p>
                    </div>
                  ) : null}
                </>
              ) : user.university ? (
                <>
                  <InfoItem
                    icon={User}
                    label="University Name"
                    value={user.university.name}
                  />
                  <InfoItem
                    icon={Mail}
                    label="Location"
                    value={user.university.location}
                  />
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      status={user.university.isApproved ? "active" : "pending"}
                    />
                    <span className="text-xs text-muted-foreground">
                      {user.university.isApproved
                        ? "Approved"
                        : "Pending Approval"}
                    </span>
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No profile details available.
                </p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Actions */}
      <motion.div
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        className="flex flex-wrap gap-2"
      >
        <Button asChild variant="outline">
          <Link href={`/dashboard/admin/users/${id}/favorites`}>
            <Heart className="mr-2 size-4" />
            View Favorites
          </Link>
        </Button>
      </motion.div>
    </div>
  );
}
