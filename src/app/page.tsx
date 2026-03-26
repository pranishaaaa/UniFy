"use client";

import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import {
  ArrowRight,
  Building2,
  Compass,
  Layers3,
  Sparkles,
} from "lucide-react";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";
import { GuestNav } from "@/components/nav/guest-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

type University = ReadUniversityDto;

const features = [
  {
    title: "Smart Discovery",
    description:
      "Find universities with filters and relevance-aware search experiences.",
    icon: Compass,
  },
  {
    title: "Compare Better",
    description:
      "Evaluate programs side by side before making your final shortlist.",
    icon: Layers3,
  },
  {
    title: "Actionable Insights",
    description:
      "Get concise, student-friendly context to choose with confidence.",
    icon: Sparkles,
  },
];

export default function Home() {
  const universitiesQuery = useQuery({
    queryKey: ["universities", "landing", 4],
    queryFn: () => apiFetch<University[]>("/api/universities?limit=4"),
  });

  const universities = universitiesQuery.data ?? [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-16 top-14 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute -right-20 top-36 h-96 w-96 rounded-full bg-accent/15 blur-3xl" />
      </div>

      <GuestNav />

      <main>
        <section className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-5 px-4 pb-8 pt-8 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-stretch lg:gap-6 lg:pt-12">
          <motion.div
            className="relative overflow-hidden rounded-3xl border border-border/70 bg-card p-7 shadow-xl shadow-black/5 sm:p-9"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
            <div className="absolute -bottom-16 left-12 h-40 w-40 rounded-full bg-accent/20 blur-3xl" />

            <div className="relative space-y-5">
              <p className="inline-flex w-fit items-center rounded-full border border-border/70 bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
                Modern university discovery platform
              </p>

              <h1 className="max-w-xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Design your academic path with clarity and confidence.
              </h1>

              <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
                UniFy brings exploration, comparison, and applications into one
                elegant and responsive experience.
              </p>

              <div className="flex flex-wrap gap-3">
                <Button
                  asChild
                  size="lg"
                  className="shadow-md shadow-primary/30"
                >
                  <Link href="/universities">
                    Explore universities
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/register">Create free account</Link>
                </Button>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="grid grid-cols-2 gap-4"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.45 }}
          >
            <Card className="col-span-2 overflow-hidden rounded-3xl border border-border/70 bg-card">
              <CardContent className="relative h-52 p-0">
                <Image
                  src="/photo-1541339907198-e08756dedf3f.avif"
                  alt="Campus"
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-linear-to-br from-primary/40 to-accent/20" />
                <div className="absolute bottom-4 left-4 rounded-xl bg-black/35 px-3 py-2 text-sm font-medium text-white backdrop-blur">
                  10,000+ institutions indexed
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border border-border/70 bg-card/80">
              <CardContent className="p-5">
                <p className="text-xs text-muted-foreground">Coverage</p>
                <p className="mt-2 text-3xl font-semibold">150+</p>
                <p className="text-sm text-muted-foreground">Countries</p>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border border-border/70 bg-card/80">
              <CardContent className="p-5">
                <p className="text-xs text-muted-foreground">Used by</p>
                <p className="mt-2 text-3xl font-semibold">1M+</p>
                <p className="text-sm text-muted-foreground">Students</p>
              </CardContent>
            </Card>
          </motion.div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ delay: index * 0.07, duration: 0.35 }}
                >
                  <Card className="h-full rounded-3xl border border-border/70 bg-card/85 shadow-md shadow-black/5">
                    <CardContent className="space-y-3 p-6">
                      <div className="grid size-10 place-items-center rounded-xl bg-primary/12 text-primary">
                        <Icon className="size-5" />
                      </div>
                      <h2 className="text-lg font-semibold">{feature.title}</h2>
                      <p className="text-sm text-muted-foreground">
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-4 pb-14 pt-6 sm:px-6">
          <div className="mb-5 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                Popular Universities
              </h2>
              <p className="text-sm text-muted-foreground">
                A quick preview from our latest catalog.
              </p>
            </div>
            <Button variant="ghost" asChild>
              <Link href="/universities">View all</Link>
            </Button>
          </div>

          {universitiesQuery.isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Card key={idx} className="rounded-3xl border border-border/70">
                  <CardContent className="space-y-3 p-5">
                    <div className="h-28 animate-pulse rounded-xl bg-muted" />
                    <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {universities.map((university) => (
                <Card
                  key={university.id}
                  className="rounded-3xl border border-border/70 bg-card/85 shadow-sm shadow-black/5"
                >
                  <CardContent className="space-y-4 p-5">
                    <div className="relative h-28 overflow-hidden rounded-xl bg-muted">
                      {university.photos?.[0] ? (
                        <Image
                          src={university.photos[0]}
                          alt={university.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="grid h-full place-items-center text-muted-foreground">
                          <Building2 className="size-6" />
                        </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <h3 className="line-clamp-1 text-sm font-semibold">
                        {university.name}
                      </h3>
                      <p className="line-clamp-1 text-xs text-muted-foreground">
                        {university.location}
                      </p>
                    </div>
                    <Button variant="outline" className="w-full" asChild>
                      <Link href={`/universities/${university.id}`}>
                        View details
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
