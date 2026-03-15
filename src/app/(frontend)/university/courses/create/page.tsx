"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";

type DegreeType = "Bachelor" | "Master" | "PhD";

type CreateCourseForm = {
  universityId: string;
  title: string;
  code: string;
  degreeType: DegreeType;
  totalCredits: string;
  durationMonths: string;
  tuitionMin: string;
  tuitionMax: string;
  currency: string;
};

const initialForm: CreateCourseForm = {
  universityId: "",
  title: "",
  code: "",
  degreeType: "Bachelor",
  totalCredits: "",
  durationMonths: "",
  tuitionMin: "",
  tuitionMax: "",
  currency: "USD",
};

const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default function CreateCoursePage() {
  const [form, setForm] = useState<CreateCourseForm>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    return (
      form.universityId.trim().length > 0 &&
      form.title.trim().length > 0 &&
      form.code.trim().length > 0 &&
      form.totalCredits.trim().length > 0 &&
      form.durationMonths.trim().length > 0
    );
  }, [form]);

  const onChange = (field: keyof CreateCourseForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!uuidRegex.test(form.universityId.trim())) {
      setError("Please enter a valid University ID (UUID format).");
      return;
    }

    const totalCredits = Number(form.totalCredits);
    const durationMonths = Number(form.durationMonths);

    if (!Number.isInteger(totalCredits) || totalCredits <= 0) {
      setError("Total credits must be a positive integer.");
      return;
    }

    if (!Number.isInteger(durationMonths) || durationMonths <= 0) {
      setError("Duration must be a positive integer.");
      return;
    }

    const tuitionMin = form.tuitionMin.trim().length
      ? Number(form.tuitionMin)
      : null;
    const tuitionMax = form.tuitionMax.trim().length
      ? Number(form.tuitionMax)
      : null;

    if (
      tuitionMin !== null &&
      (!Number.isInteger(tuitionMin) || tuitionMin <= 0)
    ) {
      setError("Tuition min must be a positive integer when provided.");
      return;
    }

    if (
      tuitionMax !== null &&
      (!Number.isInteger(tuitionMax) || tuitionMax <= 0)
    ) {
      setError("Tuition max must be a positive integer when provided.");
      return;
    }

    if (tuitionMin !== null && tuitionMax !== null && tuitionMin > tuitionMax) {
      setError("Tuition min cannot be greater than tuition max.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        universityId: form.universityId.trim(),
        title: form.title.trim(),
        totalCredits,
        code: form.code.trim(),
        degreeType: form.degreeType,
        durationMonths,
        tuitionMin,
        tuitionMax,
        currency: form.currency.trim() || null,
      };

      const response = await fetch("/api/courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.message ?? "Failed to create course");
      }

      setSuccess(
        "Course created successfully. You can now find it in Course Management.",
      );
      setForm(initialForm);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Something went wrong while creating the course.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-secondary-50 text-secondary-950">
      <header className="sticky top-0 z-20 border-b border-secondary-200/80 bg-linear-to-r from-primary-600 to-accent-600 shadow-md shadow-primary-300/20">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary-50 text-lg font-black text-primary-600 shadow-sm">
              U
            </div>
            <div className="text-xl font-bold tracking-tight text-white">
              Unify
            </div>
          </div>

          <Link
            href="/university/courses"
            className="rounded-full border border-secondary-50/60 bg-secondary-50/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-secondary-50/20"
          >
            Back To Course List
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-14 pt-8 sm:px-6 lg:px-8">
        <section className="mb-6 rounded-2xl border border-secondary-200 bg-secondary-50/80 p-6 shadow-xl shadow-primary-100 backdrop-blur">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary-600">
            University Dashboard / Courses
          </p>
          <h1 className="mt-2 text-4xl font-black tracking-tight text-secondary-950">
            Create New Course
          </h1>
          <p className="mt-2 text-sm text-secondary-700 md:text-base">
            Fill in the details below to add a new course to your university
            profile.
          </p>
        </section>

        <form
          onSubmit={onSubmit}
          className="grid gap-6 rounded-2xl border border-secondary-200 bg-white p-6 shadow-lg shadow-secondary-200/70"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-semibold text-secondary-800">
              Your University ID *
              <input
                type="text"
                value={form.universityId}
                onChange={(event) =>
                  onChange("universityId", event.target.value)
                }
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                className="mt-1 w-full rounded-lg border border-secondary-300 px-3 py-2 text-sm outline-none ring-primary-400 transition focus:ring"
                required
              />
              <span className="mt-1 block text-xs font-normal text-secondary-600">
                This connects the course to your university account.
              </span>
            </label>

            <label className="text-sm font-semibold text-secondary-800">
              Course Code *
              <input
                type="text"
                value={form.code}
                onChange={(event) => onChange("code", event.target.value)}
                placeholder="CS101"
                className="mt-1 w-full rounded-lg border border-secondary-300 px-3 py-2 text-sm outline-none ring-primary-400 transition focus:ring"
                required
              />
            </label>
          </div>

          <label className="text-sm font-semibold text-secondary-800">
            Course Title *
            <input
              type="text"
              value={form.title}
              onChange={(event) => onChange("title", event.target.value)}
              placeholder="Introduction to Computer Science"
              className="mt-1 w-full rounded-lg border border-secondary-300 px-3 py-2 text-sm outline-none ring-primary-400 transition focus:ring"
              required
            />
          </label>

          <div className="grid gap-4 md:grid-cols-3">
            <label className="text-sm font-semibold text-secondary-800">
              Degree Type *
              <select
                value={form.degreeType}
                onChange={(event) => onChange("degreeType", event.target.value)}
                className="mt-1 w-full rounded-lg border border-secondary-300 px-3 py-2 text-sm outline-none ring-primary-400 transition focus:ring"
              >
                <option value="Bachelor">Bachelor</option>
                <option value="Master">Master</option>
                <option value="PhD">PhD</option>
              </select>
            </label>

            <label className="text-sm font-semibold text-secondary-800">
              Total Credits *
              <input
                type="number"
                min={1}
                value={form.totalCredits}
                onChange={(event) =>
                  onChange("totalCredits", event.target.value)
                }
                className="mt-1 w-full rounded-lg border border-secondary-300 px-3 py-2 text-sm outline-none ring-primary-400 transition focus:ring"
                required
              />
            </label>

            <label className="text-sm font-semibold text-secondary-800">
              Duration (Months) *
              <input
                type="number"
                min={1}
                value={form.durationMonths}
                onChange={(event) =>
                  onChange("durationMonths", event.target.value)
                }
                className="mt-1 w-full rounded-lg border border-secondary-300 px-3 py-2 text-sm outline-none ring-primary-400 transition focus:ring"
                required
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <label className="text-sm font-semibold text-secondary-800">
              Tuition Min
              <input
                type="number"
                min={1}
                value={form.tuitionMin}
                onChange={(event) => onChange("tuitionMin", event.target.value)}
                className="mt-1 w-full rounded-lg border border-secondary-300 px-3 py-2 text-sm outline-none ring-primary-400 transition focus:ring"
              />
            </label>

            <label className="text-sm font-semibold text-secondary-800">
              Tuition Max
              <input
                type="number"
                min={1}
                value={form.tuitionMax}
                onChange={(event) => onChange("tuitionMax", event.target.value)}
                className="mt-1 w-full rounded-lg border border-secondary-300 px-3 py-2 text-sm outline-none ring-primary-400 transition focus:ring"
              />
            </label>

            <label className="text-sm font-semibold text-secondary-800">
              Currency
              <input
                type="text"
                value={form.currency}
                onChange={(event) =>
                  onChange("currency", event.target.value.toUpperCase())
                }
                maxLength={8}
                placeholder="USD"
                className="mt-1 w-full rounded-lg border border-secondary-300 px-3 py-2 text-sm outline-none ring-primary-400 transition focus:ring"
              />
            </label>
          </div>

          {error ? (
            <p className="rounded-lg border border-error/35 bg-error/10 px-3 py-2 text-sm font-medium text-error">
              {error}
            </p>
          ) : null}

          {success ? (
            <p className="rounded-lg border border-success/35 bg-success/10 px-3 py-2 text-sm font-medium text-success">
              {success}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3">
            <Link
              href="/university/courses"
              className="rounded-lg border border-secondary-300 px-4 py-2 text-sm font-semibold text-secondary-800 transition hover:bg-secondary-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={!canSubmit || isSubmitting}
              className="rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Creating..." : "Create Course"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
