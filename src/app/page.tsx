"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  GraduationCap,
  Layers3,
  MapPin,
  Search,
  Shield,
  Sparkles,
  Star,
  TrendingUp,
  Zap,
} from "lucide-react";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";
import { GuestNav } from "@/components/nav/guest-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";

/* ------------------------------------------------------------------ */
/*  Static data                                                       */
/* ------------------------------------------------------------------ */

const features = [
  {
    icon: Zap,
    title: "Lightning Fast Search",
    description:
      "Find your perfect university in seconds with powerful filters and smart relevance.",
  },
  {
    icon: Shield,
    title: "Transparent & Free",
    description:
      "All information is openly available — no hidden fees, no paywalls.",
  },
  {
    icon: Compass,
    title: "Personalised Matches",
    description:
      "Tell us what matters to you and we'll surface universities that actually fit.",
  },
  {
    icon: Sparkles,
    title: "Real Student Reviews",
    description:
      "Honest feedback from actual students, not polished marketing copy.",
  },
];

const testimonials = [
  {
    name: "Sarah",
    school: "Now at Yale",
    content:
      "Got into 7 schools I never even knew existed. This site opened my eyes to so many options.",
    avatar: "S",
  },
  {
    name: "James",
    school: "UCL Student",
    content:
      "The scholarship search alone saved me thousands. Worth every second I spent here.",
    avatar: "J",
  },
  {
    name: "Priya",
    school: "Going to Oxford",
    content:
      "Finally, a university finder that doesn't feel like it was designed decades ago.",
    avatar: "P",
  },
  {
    name: "Alex",
    school: "MIT '26",
    content:
      "Better than any college consultant I've worked with — and completely free.",
    avatar: "A",
  },
];

const quickTags = ["Computer Science", "Medicine", "Business", "Engineering"];

/* ------------------------------------------------------------------ */
/*  Spotlight carousel (Library-Management-style)                     */
/* ------------------------------------------------------------------ */

function Spotlight({
  universities,
}: {
  universities: ReadUniversityDto[];
}) {
  const [active, setActive] = useState(0);
  const total = universities.length;

  const next = useCallback(
    () => setActive((i) => (i + 1) % total),
    [total],
  );
  const prev = useCallback(
    () => setActive((i) => (i - 1 + total) % total),
    [total],
  );

  useEffect(() => {
    if (total === 0) return;
    const id = setInterval(next, 6000);
    return () => clearInterval(id);
  }, [next, total]);

  if (total === 0) return null;

  const uni = universities[active];
  const image = uni.photos?.[0];

  return (
    <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-card shadow-xl">
      <div className="grid min-h-[320px] grid-cols-1 md:grid-cols-[1fr_280px]">
        {/* text side */}
        <div className="relative flex flex-col justify-center gap-4 p-8 md:p-10">
          {/* nav arrows */}
          <div className="absolute right-4 top-4 flex gap-1 md:hidden">
            <button
              onClick={prev}
              className="rounded-full bg-muted/60 p-1.5 text-muted-foreground hover:bg-muted"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              onClick={next}
              className="rounded-full bg-muted/60 p-1.5 text-muted-foreground hover:bg-muted"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={uni.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.35 }}
              className="space-y-3"
            >
              <div className="flex items-center gap-2">
                <Badge variant="default" className="text-xs">
                  <GraduationCap className="mr-1 size-3" />
                  University
                </Badge>
                {uni.location && (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="size-3" />
                    {uni.location}
                  </span>
                )}
              </div>

              <h3 className="text-2xl font-bold leading-tight md:text-3xl">
                {uni.name}
              </h3>

              {uni.description && (
                <p className="line-clamp-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
                  {uni.description}
                </p>
              )}

              <Button asChild size="sm" className="mt-2 w-fit shadow-md shadow-primary/20">
                <Link href={`/universities/${uni.id}`}>
                  View details
                  <ArrowRight className="ml-1 size-3.5" />
                </Link>
              </Button>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* image side */}
        <div className="relative hidden md:block">
          <AnimatePresence mode="wait">
            <motion.div
              key={uni.id}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0"
            >
              {image ? (
                <Image
                  src={image}
                  alt={uni.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="grid h-full place-items-center bg-muted">
                  <Building2 className="size-12 text-muted-foreground" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-card/80" />
            </motion.div>
          </AnimatePresence>

          {/* desktop arrows */}
          <div className="absolute bottom-4 right-4 z-10 flex gap-1.5">
            <button
              onClick={prev}
              className="rounded-full bg-black/40 p-1.5 text-white backdrop-blur-sm hover:bg-black/60"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              onClick={next}
              className="rounded-full bg-black/40 p-1.5 text-white backdrop-blur-sm hover:bg-black/60"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {/* dots */}
      <div className="flex items-center justify-center gap-1.5 pb-5">
        {universities.map((_, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={`h-2 rounded-full transition-all ${
              i === active
                ? "w-5 bg-primary"
                : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                              */
/* ------------------------------------------------------------------ */

export default function Home() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const universitiesQuery = useQuery({
    queryKey: ["universities", "landing", 8],
    queryFn: () => apiFetch<ReadUniversityDto[]>("/api/universities?limit=8"),
  });

  const universities = universitiesQuery.data ?? [];
  const spotlightUnis = universities.slice(0, 5);
  const gridUnis = universities;

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/universities?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push("/universities");
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Ambient background blobs */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-16 top-14 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute -right-20 top-36 h-96 w-96 rounded-full bg-accent/15 blur-3xl" />
      </div>

      <GuestNav />

      <main>
        {/* ── HERO ─────────────────────────────────────────────── */}
        <section className="mx-auto w-full max-w-7xl px-4 pb-10 pt-8 sm:px-6 lg:pt-14">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
            {/* Left — text + search */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/60 px-4 py-1.5">
                <Sparkles className="size-4 text-primary" />
                <span className="text-sm font-medium text-muted-foreground">
                  Over 5,000 universities &bull; 150+ countries
                </span>
              </div>

              <h1 className="mb-5 text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                Find where you{" "}
                <span className="text-primary">belong</span>
              </h1>

              <p className="mb-8 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
                UniFy brings exploration, comparison, and applications into one
                elegant experience — so you can design your academic path with clarity.
              </p>

              {/* Quick stats */}
              <div className="mb-8 flex flex-wrap gap-6">
                <div className="flex items-center gap-2">
                  <span className="size-2 animate-pulse rounded-full bg-green-500" />
                  <span className="text-sm text-muted-foreground">
                    1.2M students found their match
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="size-2 animate-pulse rounded-full bg-primary" />
                  <span className="text-sm text-muted-foreground">
                    $2B+ in scholarships found
                  </span>
                </div>
              </div>

              {/* Search card */}
              <form
                onSubmit={handleSearch}
                className="rounded-2xl border border-border/70 bg-card p-5 shadow-xl shadow-black/5"
              >
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="What do you want to study?"
                      className="h-12 pl-10 text-base"
                    />
                  </div>
                  <Button type="submit" size="lg" className="h-12 shadow-md shadow-primary/30">
                    Start exploring
                  </Button>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/50 pt-3">
                  <span className="text-xs text-muted-foreground">Try:</span>
                  {quickTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        setSearchQuery(tag);
                        router.push(`/universities?search=${encodeURIComponent(tag)}`);
                      }}
                      className="rounded-full bg-muted/70 px-3 py-1 text-xs text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </form>
            </motion.div>

            {/* Right — image grid */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="relative hidden lg:block"
            >
              <div className="grid grid-cols-2 gap-4">
                <motion.div
                  whileHover={{ scale: 1.04, rotate: -1 }}
                  className="relative h-56 overflow-hidden rounded-2xl shadow-xl"
                >
                  <Image
                    src="/photo-1541339907198-e08756dedf3f.avif"
                    alt="Campus life"
                    fill
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <span className="absolute bottom-3 left-3 text-sm font-medium text-white">
                    Campus Life
                  </span>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.04, rotate: 1 }}
                  className="relative mt-8 h-56 overflow-hidden rounded-2xl shadow-xl"
                >
                  <Image
                    src="/photo-1541339907198-e08756dedf3f.avif"
                    alt="Your future"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <span className="absolute bottom-3 left-3 text-sm font-medium text-white">
                    Your Future
                  </span>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.03, rotate: -1 }}
                  className="relative col-span-2 h-56 overflow-hidden rounded-2xl shadow-xl"
                >
                  <Image
                    src="/photo-1541339907198-e08756dedf3f.avif"
                    alt="World-class resources"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <span className="absolute bottom-3 left-3 text-sm font-medium text-white">
                    World-class Resources
                  </span>
                </motion.div>
              </div>

              {/* Floating card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55, duration: 0.5 }}
                className="absolute -bottom-4 -left-4 rounded-xl border border-border/60 bg-card p-4 shadow-2xl"
              >
                <div className="flex items-center gap-3">
                  <div className="grid size-11 place-items-center rounded-full bg-gradient-to-br from-green-400 to-emerald-500">
                    <TrendingUp className="size-5 text-white" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">98%</p>
                    <p className="text-xs text-muted-foreground">
                      Admission success rate
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ── SPOTLIGHT CAROUSEL ─────────────────────────────── */}
        {spotlightUnis.length > 0 && (
          <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="mb-2 text-2xl font-bold tracking-tight sm:text-3xl">
                New Universities
              </h2>
              <p className="mb-6 text-sm text-muted-foreground">
                A rotating spotlight of recently added institutions.
              </p>
            </motion.div>

            <Spotlight universities={spotlightUnis} />
          </section>
        )}

        {/* ── RECOMMENDS GRID ────────────────────────────────── */}
        <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
          <div className="mb-6 flex items-end justify-between gap-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Recommends
              </h2>
              <p className="text-sm text-muted-foreground">
                Top picks from our latest catalog.
              </p>
            </motion.div>
            <Button variant="ghost" asChild className="gap-1">
              <Link href="/universities">
                View all <ArrowUpRight className="size-4" />
              </Link>
            </Button>
          </div>

          {universitiesQuery.isLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Card
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-border/70"
                >
                  <CardContent className="space-y-3 p-0">
                    <div className="h-44 animate-pulse bg-muted" />
                    <div className="space-y-2 p-4">
                      <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                      <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {gridUnis.map((university, index) => (
                <motion.div
                  key={university.id}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06, duration: 0.4 }}
                >
                  <Link href={`/universities/${university.id}`} className="group block">
                    <Card className="overflow-hidden rounded-2xl border border-border/70 bg-card/90 shadow-sm transition-all duration-300 hover:shadow-xl hover:border-primary/30">
                      {/* Image */}
                      <div className="relative h-44 overflow-hidden">
                        {university.photos?.[0] ? (
                          <Image
                            src={university.photos[0]}
                            alt={university.name}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                        ) : (
                          <div className="grid h-full place-items-center bg-muted">
                            <Building2 className="size-8 text-muted-foreground" />
                          </div>
                        )}
                        {/* Rating badge — top-right like Library Management */}
                        <div className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full bg-black/50 px-2 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">
                          <Star className="size-3 fill-yellow-400 text-yellow-400" />
                          4.{5 - (index % 3)}
                        </div>
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      </div>
                      {/* Info */}
                      <CardContent className="space-y-1.5 p-4">
                        <h3 className="line-clamp-1 text-sm font-bold group-hover:text-primary transition-colors">
                          {university.name}
                        </h3>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="size-3" />
                          <span className="line-clamp-1">
                            {university.location || "Location N/A"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 pt-0.5 text-xs text-muted-foreground">
                          <GraduationCap className="size-3 text-primary/60" />
                          Rank #{index + 1}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          {/* Browse more banner */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-10 rounded-3xl border border-border/70 bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5 p-8"
          >
            <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
              <div>
                <h3 className="text-xl font-bold">
                  Can&apos;t find what you&apos;re looking for?
                </h3>
                <p className="text-sm text-muted-foreground">
                  Browse 5,000+ more universities or let us help you find the
                  perfect match.
                </p>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" asChild>
                  <Link href="/universities">Browse all</Link>
                </Button>
                <Button asChild className="shadow-md shadow-primary/20">
                  <Link href="/register">Get matched</Link>
                </Button>
              </div>
            </div>
          </motion.div>
        </section>

        {/* ── FEATURES ────────────────────────────────────────── */}
        <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-12 max-w-2xl"
          >
            <h2 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Why people actually use this
            </h2>
            <p className="text-base text-muted-foreground">
              We built this because university search needed a rethink.
              Here&apos;s what makes UniFy different.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08, duration: 0.4 }}
                  className="group"
                >
                  <Card className="h-full rounded-3xl border-2 border-border/60 bg-card/90 transition-all duration-300 hover:border-primary/30 hover:shadow-xl">
                    <CardContent className="flex items-start gap-4 p-7">
                      <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="size-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold">{feature.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          {feature.description}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {/* Quote block */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 overflow-hidden rounded-3xl bg-primary p-8 text-primary-foreground md:p-12"
          >
            <div className="relative max-w-3xl">
              <div className="absolute -right-10 -top-10 size-56 rounded-full bg-white/10 blur-3xl" />
              <p className="relative text-4xl leading-none">&ldquo;</p>
              <p className="relative mt-2 text-xl font-bold leading-relaxed md:text-2xl">
                I spent 3 months on other sites and got nowhere. Found my dream
                school in 20 minutes here.
              </p>
              <div className="relative mt-6 flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-full bg-white/20 font-bold">
                  MK
                </div>
                <div>
                  <p className="font-semibold">Marcus Kim</p>
                  <p className="text-sm opacity-80">Stanford &apos;25</p>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* ── TESTIMONIALS ────────────────────────────────────── */}
        <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <h2 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Don&apos;t take our word for it
            </h2>
            <p className="text-base text-muted-foreground">
              Real students, real results.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {testimonials.map((t, index) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08, duration: 0.4 }}
                className="group"
              >
                <Card className="h-full rounded-2xl border-2 border-border/60 bg-card/80 transition-all duration-300 hover:border-primary/20 hover:bg-primary/5">
                  <CardContent className="p-6">
                    <div className="mb-4 grid size-10 place-items-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                      {t.avatar}
                    </div>
                    <p className="mb-5 text-sm leading-relaxed text-muted-foreground">
                      &ldquo;{t.content}&rdquo;
                    </p>
                    <div className="border-t border-border/50 pt-4">
                      <p className="font-semibold">{t.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {t.school}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Social proof */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-12 text-center"
          >
            <div className="flex flex-col items-center justify-center gap-6 text-muted-foreground md:flex-row">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {["S", "J", "P", "A", "M"].map((l, i) => (
                    <div
                      key={i}
                      className="flex size-9 items-center justify-center rounded-full border-2 border-background bg-muted text-xs font-bold"
                    >
                      {l}
                    </div>
                  ))}
                </div>
                <span className="font-medium">1.2M+ students</span>
              </div>
              <div className="hidden h-6 w-px bg-border md:block" />
              <span className="font-medium">
                Trusted by students in 150+ countries
              </span>
            </div>
          </motion.div>
        </section>

        {/* ── CTA ─────────────────────────────────────────────── */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-accent py-20 text-primary-foreground">
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.35, 0.2] }}
            transition={{ duration: 8, repeat: Infinity }}
            className="pointer-events-none absolute right-0 top-0 size-96 rounded-full bg-white/10 blur-3xl"
          />
          <motion.div
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.35, 0.2] }}
            transition={{ duration: 10, repeat: Infinity }}
            className="pointer-events-none absolute bottom-0 left-0 size-96 rounded-full bg-white/10 blur-3xl"
          />

          <div className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="mb-5 text-4xl font-bold tracking-tight sm:text-5xl">
                Ready to find your school?
              </h2>
              <p className="mx-auto mb-10 max-w-xl text-lg opacity-85">
                Join 1.2M+ students who&apos;ve already found where they belong.
              </p>

              <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  variant="secondary"
                  className="text-base font-bold shadow-xl"
                >
                  <Link href="/universities">
                    Start searching — it&apos;s free
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
              </div>

              <div className="mt-8 flex flex-wrap justify-center gap-5 text-sm opacity-75">
                {[
                  "No signup required",
                  "Takes 2 minutes",
                  "100% free forever",
                ].map((text) => (
                  <span key={text} className="flex items-center gap-1.5">
                    <svg
                      className="size-4 text-green-300"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {text}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── FOOTER ──────────────────────────────────────────── */}
        <footer className="border-t border-border bg-card">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
            <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
              {/* Brand */}
              <div className="col-span-2">
                <span className="text-xl font-bold">UniFy</span>
                <p className="mt-3 max-w-xs text-sm text-muted-foreground">
                  Helping students find their perfect university — one search at
                  a time.
                </p>
              </div>

              {[
                {
                  title: "Product",
                  links: [
                    { label: "Search", href: "/universities" },
                    { label: "Scholarships", href: "/universities" },
                    { label: "Compare", href: "/universities/compare" },
                  ],
                },
                {
                  title: "Company",
                  links: [
                    { label: "About", href: "/" },
                    { label: "Contact", href: "/" },
                  ],
                },
                {
                  title: "Account",
                  links: [
                    { label: "Sign in", href: "/login" },
                    { label: "Register", href: "/register" },
                  ],
                },
              ].map((section) => (
                <div key={section.title}>
                  <h4 className="mb-3 font-semibold">{section.title}</h4>
                  <ul className="space-y-2">
                    {section.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="text-sm text-muted-foreground transition-colors hover:text-primary"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border/60 pt-8 text-sm text-muted-foreground md:flex-row">
              <p>&copy; {new Date().getFullYear()} UniFy. All rights reserved.</p>
              <div className="flex gap-5">
                <Link href="/" className="hover:text-primary transition-colors">
                  Privacy
                </Link>
                <Link href="/" className="hover:text-primary transition-colors">
                  Terms
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
