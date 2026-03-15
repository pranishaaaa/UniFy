"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type DegreeType = "Bachelor" | "Master" | "PhD";
type CourseStatus = "Published" | "Draft" | "Archived";

type Course = {
  id: string;
  universityId: string;
  title: string;
  totalCredits: number;
  code: string;
  degreeType: DegreeType;
  durationMonths: number;
  tuitionMin?: number | null;
  tuitionMax?: number | null;
  currency?: string | null;
  createdAt: string;
  updatedAt?: string;
};

type DecoratedCourse = Course & {
  status: CourseStatus;
  students: number;
  views: number;
  completionRate: number;
  lessons: number;
  modules: number;
  thumbnail: string;
  category: string;
};

const COURSE_THUMBNAILS: string[] = [
  "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=1600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1507146426996-ef05306b995a?w=1600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=1600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600&auto=format&fit=crop",
];

const STATUS_ORDER: CourseStatus[] = ["Published", "Draft", "Archived"];

const formatCompactNumber = (value: number) =>
  new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

const formatCurrency = (value: number, currency: string) => {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);
  } catch {
    return `$${formatCompactNumber(value)}`;
  }
};

const statusBadgeClass = (status: CourseStatus): string => {
  if (status === "Published") {
    return "bg-emerald-100 text-emerald-700 border border-emerald-200";
  }
  if (status === "Draft") {
    return "bg-amber-100 text-amber-700 border border-amber-200";
  }
  return "bg-slate-200 text-slate-700 border border-slate-300";
};

const seededNumber = (seed: string, min: number, max: number): number => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }

  const positive = Math.abs(hash);
  return min + (positive % (max - min + 1));
};

export default function UniversityCoursesPage() {
  const [courses, setCourses] = useState<DecoratedCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [degreeFilter, setDegreeFilter] = useState<string>("All Degrees");
  const [statusFilter, setStatusFilter] = useState<string>("All Statuses");

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch("/api/universities/courses");
        if (!response.ok) {
          throw new Error("Failed to fetch courses");
        }

        const payload = (await response.json()) as Course[];
        const enriched = payload.map((course, index) => {
          const seeded = seededNumber(course.id ?? `${index}`, 0, 10_000);
          const status = STATUS_ORDER[index % STATUS_ORDER.length];

          return {
            ...course,
            status,
            students: 3000 + (seeded % 48_000),
            views: 10_000 + (seeded % 80_000),
            completionRate: 55 + (seeded % 40),
            lessons: 28 + (seeded % 80),
            modules: 8 + (seeded % 22),
            thumbnail: COURSE_THUMBNAILS[index % COURSE_THUMBNAILS.length],
            category: course.degreeType,
          } satisfies DecoratedCourse;
        });

        setCourses(enriched);
      } catch (error) {
        console.error("Error fetching courses:", error);
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const query = searchTerm.trim().toLowerCase();
      const matchesSearch =
        query.length === 0 ||
        course.title.toLowerCase().includes(query) ||
        course.code.toLowerCase().includes(query);
      const matchesDegree =
        degreeFilter === "All Degrees" || course.degreeType === degreeFilter;
      const matchesStatus =
        statusFilter === "All Statuses" || course.status === statusFilter;

      return matchesSearch && matchesDegree && matchesStatus;
    });
  }, [courses, degreeFilter, searchTerm, statusFilter]);

  const publishedCount = courses.filter(
    (course) => course.status === "Published",
  ).length;
  const totalStudents = courses.reduce(
    (sum, course) => sum + course.students,
    0,
  );
  const totalRevenue = courses.reduce(
    (sum, course) =>
      sum +
      Math.round(((course.tuitionMin ?? 0) + (course.tuitionMax ?? 0)) / 2),
    0,
  );

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#ecfeff_0%,#f8fafc_35%,#eef2ff_100%)] text-slate-900">
      <header className="sticky top-0 z-20 border-b border-emerald-200/70 bg-linear-to-r from-emerald-500 to-teal-500 shadow-md">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg font-black text-emerald-600 shadow-sm">
              U
            </div>
            <div className="text-xl font-bold tracking-tight text-white">
              Unify
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-medium text-emerald-50 lg:flex">
            <Link className="transition hover:text-white" href="/">
              Dashboard
            </Link>
            <Link className="transition hover:text-white" href="/discover">
              Discover
            </Link>
            <Link className="text-white" href="/university/courses">
              Courses
            </Link>
            <Link className="transition hover:text-white" href="/profile">
              Profile
            </Link>
          </nav>

          <button className="rounded-full border border-white/40 bg-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/25">
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 pb-12 pt-7 sm:px-6 lg:px-8">
        <section className="mb-6 flex flex-col gap-5 rounded-2xl border border-white/80 bg-white/80 p-5 shadow-xl shadow-emerald-100 backdrop-blur md:p-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-600">
                University / Courses
              </p>
              <h1 className="mt-1 text-4xl font-black tracking-tight text-slate-900">
                Course Management
              </h1>
              <p className="mt-2 text-sm text-slate-600 md:text-base">
                Track educational programs, monitor completion signals, and
                manage course quality in one place.
              </p>
            </div>

            <Link
              href="/university/courses/create"
              className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-500"
            >
              <span className="text-base leading-none">+</span>
              Create New Course
            </Link>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <article className="rounded-xl border border-slate-200 bg-linear-to-br from-white to-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Total Courses
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">
                {courses.length}
              </p>
            </article>

            <article className="rounded-xl border border-emerald-200 bg-linear-to-br from-emerald-50 to-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                Published
              </p>
              <p className="mt-2 text-3xl font-extrabold text-emerald-700">
                {publishedCount}
              </p>
            </article>

            <article className="rounded-xl border border-sky-200 bg-linear-to-br from-sky-50 to-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-600">
                Total Students
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">
                {formatCompactNumber(totalStudents)}
              </p>
            </article>

            <article className="rounded-xl border border-amber-200 bg-linear-to-br from-amber-50 to-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-600">
                Revenue Signal
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">
                {formatCurrency(totalRevenue, courses[0]?.currency ?? "USD")}
              </p>
            </article>
          </div>

          <div className="grid gap-3 xl:grid-cols-[2fr_1fr_1fr]">
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <label
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500"
                htmlFor="search-courses"
              >
                Search
              </label>
              <input
                id="search-courses"
                type="text"
                placeholder="Search by title or code"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="w-full border-0 bg-transparent p-0 text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400"
              />
            </div>

            <label className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 shadow-sm">
              Degree
              <select
                className="mt-1 w-full border-0 bg-transparent p-0 text-sm font-semibold uppercase tracking-normal text-slate-900 outline-none"
                value={degreeFilter}
                onChange={(event) => setDegreeFilter(event.target.value)}
              >
                <option>All Degrees</option>
                <option>Bachelor</option>
                <option>Master</option>
                <option>PhD</option>
              </select>
            </label>

            <label className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 shadow-sm">
              Status
              <select
                className="mt-1 w-full border-0 bg-transparent p-0 text-sm font-semibold uppercase tracking-normal text-slate-900 outline-none"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option>All Statuses</option>
                <option>Published</option>
                <option>Draft</option>
                <option>Archived</option>
              </select>
            </label>
          </div>
        </section>

        <section className="space-y-4">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-md">
              <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
              <p className="mt-4 text-sm font-medium text-slate-600">
                Loading course catalog...
              </p>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-md">
              <p className="text-lg font-semibold text-slate-700">
                No courses match your filters.
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Try clearing one filter or search with another keyword.
              </p>
            </div>
          ) : (
            filteredCourses.map((course, index) => (
              <article
                key={course.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/70 transition hover:-translate-y-0.5 hover:shadow-xl"
                style={{ animation: `fadeIn 240ms ease ${index * 40}ms both` }}
              >
                <div className="grid gap-0 md:grid-cols-[260px_1fr]">
                  <div
                    className="min-h-44 bg-cover bg-center"
                    style={{ backgroundImage: `url(${course.thumbnail})` }}
                    aria-hidden
                  />

                  <div className="p-5 md:p-6">
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div>
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${statusBadgeClass(course.status)}`}
                          >
                            {course.status}
                          </span>
                          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
                            {course.degreeType}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                            {course.code}
                          </span>
                        </div>

                        <h2 className="text-2xl font-black tracking-tight text-slate-900">
                          {course.title}
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                          {course.modules} modules · {course.lessons} lessons ·{" "}
                          {course.durationMonths} months · {course.totalCredits}{" "}
                          credits
                        </p>
                      </div>

                      <button className="self-start rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50">
                        Manage
                      </button>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                      <div className="rounded-lg bg-slate-50 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          Students
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-slate-900">
                          {formatCompactNumber(course.students)}
                        </p>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          Views
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-slate-900">
                          {formatCompactNumber(course.views)}
                        </p>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          Tuition
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-slate-900">
                          {formatCurrency(
                            Math.round(
                              ((course.tuitionMin ?? 0) +
                                (course.tuitionMax ?? 0)) /
                                2,
                            ),
                            course.currency ?? "USD",
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="mb-1 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
                        <span>Completion</span>
                        <span>{course.completionRate}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200">
                        <div
                          className="h-2 rounded-full bg-linear-to-r from-cyan-500 to-emerald-500"
                          style={{ width: `${course.completionRate}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      </main>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
