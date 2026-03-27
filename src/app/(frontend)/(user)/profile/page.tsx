"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  User,
  Mail,
  Phone,
  Shield,
  Calendar,
  Save,
  FileText,
  Heart,
  GraduationCap,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/shared/stat-card";
import { useAuth } from "@/providers/auth-provider";
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({ applications: 0, favorites: 0 });

  useEffect(() => {
    if (user) {
      setName(user.username ?? "");
      setEmail(user.email ?? "");
      setPhone(((user as Record<string, unknown>).phone as string) ?? "");
    }
  }, [user]);

  useEffect(() => {
    async function fetchStats() {
      try {
        const [apps, favs] = await Promise.all([
          apiFetch<unknown[]>("/api/applications").catch(() => []),
          apiFetch<unknown[]>("/api/favorites").catch(() => []),
        ]);
        setStats({ applications: apps.length, favorites: favs.length });
      } catch {
        /* ignore */
      }
    }
    if (user) fetchStats();
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiFetch(`/api/users/${user?.id}`, {
        method: "PUT",
        body: JSON.stringify({
          username: name,
          email,
          phone: phone || undefined,
        }),
      });
    } catch {
      /* toast would go here */
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-8">
        <Skeleton className="mb-2 h-9 w-48" />
        <Skeleton className="mb-8 h-5 w-80" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl lg:col-span-2" />
        </div>
      </div>
    );
  }

  const initials =
    name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?";

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <PageHeader
        title="My Profile"
        subtitle="Manage your account information and activity overview."
        badge={
          user?.role ? (
            <Badge variant="secondary" className="capitalize">
              <Shield className="mr-1 size-3" />
              {user.role}
            </Badge>
          ) : undefined
        }
      />

      {/* Stats row */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="mb-8 grid gap-4 sm:grid-cols-3"
      >
        <StatCard
          icon={FileText}
          label="Applications"
          value={stats.applications}
        />
        <StatCard icon={Heart} label="Favorites" value={stats.favorites} />
        <StatCard
          icon={Calendar}
          label="Member Since"
          value={user?.createdAt ? new Date(user.createdAt).getFullYear() : "—"}
        />
      </motion.div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid gap-6 lg:grid-cols-3"
      >
        {/* Profile card */}
        <motion.div variants={fadeInUp}>
          <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
            <CardContent className="flex flex-col items-center pt-8 pb-6 text-center">
              <div className="flex size-20 items-center justify-center rounded-full bg-linear-to-br from-primary to-accent text-2xl font-bold text-primary-foreground shadow-lg">
                {initials}
              </div>
              <p className="mt-4 text-lg font-semibold">{name || "—"}</p>
              <p className="text-sm text-muted-foreground">{email}</p>
              {phone ? (
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <Phone className="size-3" />
                  {phone}
                </p>
              ) : null}
              <Badge variant="outline" className="mt-3 capitalize">
                <GraduationCap className="mr-1 size-3" />
                {user?.role ?? "User"}
              </Badge>
            </CardContent>
          </Card>
        </motion.div>

        {/* Edit form */}
        <motion.div variants={fadeInUp} className="lg:col-span-2">
          <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="size-5 text-primary" />
                Edit Profile
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">
                    <User className="mr-1 inline size-3.5" />
                    Username
                  </Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your username"
                    className="bg-card/60 border-border/60"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">
                    <Mail className="mr-1 inline size-3.5" />
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email"
                    className="bg-card/60 border-border/60"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="phone">
                    <Phone className="mr-1 inline size-3.5" />
                    Phone
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 234 567 890"
                    className="bg-card/60 border-border/60"
                  />
                </div>
              </div>
              <Button onClick={handleSave} disabled={saving} className="mt-6">
                <Save className="mr-2 size-4" />
                {saving ? "Saving…" : "Save Changes"}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}
