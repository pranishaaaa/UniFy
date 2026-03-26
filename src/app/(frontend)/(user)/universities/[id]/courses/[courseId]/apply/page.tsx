"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";

type ApplyType = "Normal" | "Quick";

type ApplicationFormState = {
  applicantFullName: string;
  applicantEmail: string;
  applicantPhone: string;
  applicantDateOfBirth: string;
  applicantNationality: string;
  applicantCurrentEducation: string;
  applicantGpa: string;
  applicantStatement: string;
  applicantDocuments: string;
};

const initialFormState: ApplicationFormState = {
  applicantFullName: "",
  applicantEmail: "",
  applicantPhone: "",
  applicantDateOfBirth: "",
  applicantNationality: "",
  applicantCurrentEducation: "",
  applicantGpa: "",
  applicantStatement: "",
  applicantDocuments: "",
};

export default function CourseApplyPage() {
  const router = useRouter();
  const params = useParams<{ id: string; courseId: string }>();
  const { user, loading } = useAuth();

  const [applyType, setApplyType] = useState<ApplyType>("Normal");
  const [form, setForm] = useState<ApplicationFormState>(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canUseQuickApply = user?.role === "Student";

  const mergedPayload = useMemo(() => {
    const fromProfileName = user?.username ?? "";

    return {
      applicantFullName: form.applicantFullName || fromProfileName,
      applicantEmail: form.applicantEmail || user?.email || "",
      applicantPhone: form.applicantPhone || user?.phone || "",
      applicantDateOfBirth: form.applicantDateOfBirth,
      applicantNationality: form.applicantNationality,
      applicantCurrentEducation: form.applicantCurrentEducation,
      applicantGpa: form.applicantGpa,
      applicantStatement: form.applicantStatement,
      applicantDocuments: form.applicantDocuments
        .split("\n")
        .map((entry) => entry.trim())
        .filter(Boolean),
    };
  }, [form, user]);

  const handleChange = (key: keyof ApplicationFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!params?.courseId) {
      setError("Course id is missing");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await apiFetch("/api/applications", {
        method: "POST",
        body: JSON.stringify({
          courseId: params.courseId,
          applyType,
          ...mergedPayload,
        }),
      });

      router.push("/profile/applications");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit application",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">Apply to Course</h1>
            <p className="text-sm text-muted-foreground">
              Use normal apply for guest/manual submission, or quick apply as a
              logged-in student.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link
              href={`/universities/${params?.id}/courses/${params?.courseId}`}
            >
              Back to Course
            </Link>
          </Button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2">
          <Button
            variant={applyType === "Normal" ? "default" : "outline"}
            onClick={() => setApplyType("Normal")}
          >
            Normal Apply
          </Button>
          <Button
            variant={applyType === "Quick" ? "default" : "outline"}
            onClick={() => setApplyType("Quick")}
          >
            Quick Apply
          </Button>
        </div>

        {applyType === "Quick" && !loading && !canUseQuickApply ? (
          <div className="mt-4 rounded-lg border border-dashed border-border p-4 text-sm">
            <p className="font-medium">Quick apply is locked</p>
            <p className="mt-1 text-muted-foreground">
              Login as a student to auto-fill your profile details and submit
              faster.
            </p>
            <Button asChild className="mt-3" size="sm">
              <Link href="/login">Login to unlock</Link>
            </Button>
          </div>
        ) : null}

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Full Name</Label>
            <Input
              value={mergedPayload.applicantFullName}
              onChange={(e) =>
                handleChange("applicantFullName", e.target.value)
              }
              disabled={applyType === "Quick" && canUseQuickApply}
            />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              type="email"
              value={mergedPayload.applicantEmail}
              onChange={(e) => handleChange("applicantEmail", e.target.value)}
              disabled={applyType === "Quick" && canUseQuickApply}
            />
          </div>
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input
              value={mergedPayload.applicantPhone}
              onChange={(e) => handleChange("applicantPhone", e.target.value)}
              disabled={applyType === "Quick" && canUseQuickApply}
            />
          </div>
          <div className="space-y-2">
            <Label>Date of Birth</Label>
            <Input
              type="date"
              value={form.applicantDateOfBirth}
              onChange={(e) =>
                handleChange("applicantDateOfBirth", e.target.value)
              }
            />
          </div>
          <div className="space-y-2">
            <Label>Nationality</Label>
            <Input
              value={form.applicantNationality}
              onChange={(e) =>
                handleChange("applicantNationality", e.target.value)
              }
            />
          </div>
          <div className="space-y-2">
            <Label>Current Education</Label>
            <Input
              value={form.applicantCurrentEducation}
              onChange={(e) =>
                handleChange("applicantCurrentEducation", e.target.value)
              }
              placeholder="e.g. High School, Bachelor in CS"
            />
          </div>
          <div className="space-y-2">
            <Label>GPA / Grade</Label>
            <Input
              value={form.applicantGpa}
              onChange={(e) => handleChange("applicantGpa", e.target.value)}
            />
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <Label>Statement of Purpose</Label>
          <textarea
            className="min-h-32 w-full rounded-md border border-border bg-background p-3 text-sm"
            value={form.applicantStatement}
            onChange={(e) => handleChange("applicantStatement", e.target.value)}
            placeholder="Why do you want to join this program?"
          />
        </div>

        <div className="mt-4 space-y-2">
          <Label>Document URLs (one per line)</Label>
          <textarea
            className="min-h-24 w-full rounded-md border border-border bg-background p-3 text-sm"
            value={form.applicantDocuments}
            onChange={(e) => handleChange("applicantDocuments", e.target.value)}
            placeholder="https://.../cv.pdf&#10;https://.../transcript.pdf"
          />
        </div>

        {error ? (
          <p className="mt-4 text-sm text-destructive">{error}</p>
        ) : null}

        <div className="mt-6 flex justify-end">
          <Button
            onClick={handleSubmit}
            disabled={
              isSubmitting ||
              (applyType === "Quick" && !loading && !canUseQuickApply)
            }
          >
            {isSubmitting ? "Submitting..." : "Submit Application"}
          </Button>
        </div>
      </div>
    </div>
  );
}
