"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ProfilePage() {
  const [name, setName] = useState("Alex Johnson");
  const [email, setEmail] = useState("alex@example.com");

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <PageHeader title="My Profile" subtitle="Manage your account information and activity overview." />
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-xl font-semibold text-primary">
            AJ
          </div>
          <p className="mt-4 text-lg font-semibold">{name}</p>
          <p className="text-sm text-muted-foreground">{email}</p>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-semibold">Edit Profile</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" />
            <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
          </div>
          <Button className="mt-4">Save Changes</Button>
        </section>
      </div>
    </div>
  );
}
