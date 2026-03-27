"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  User,
  FileText,
  Send,
  Zap,
  Lock,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import { fadeInUp, fadeInLeft, staggerContainer } from "@/lib/motion";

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

const steps = [
  { id: 0, label: "Personal Info", icon: User },
  { id: 1, label: "Education", icon: FileText },
  { id: 2, label: "Submit", icon: Send },
];

export default function CourseApplyPage() {
  const router = useRouter();
  const params = useParams<{ id: string; courseId: string }>();
  const { user, loading } = useAuth();

  const [applyType, setApplyType] = useState<ApplyType>("Normal");
  const [form, setForm] = useState<ApplicationFormState>(initialFormState);
  const [step, setStep] = useState(0);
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

  const progressPercent = ((step + 1) / steps.length) * 100;
  const isQuickLocked = applyType === "Quick" && !loading && !canUseQuickApply;

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      {/* Back button */}
      <motion.div variants={fadeInLeft} initial="hidden" animate="visible">
        <Button
          variant="ghost"
          size="sm"
          className="mb-6 gap-1.5 text-muted-foreground"
          asChild
        >
          <Link
            href={`/universities/${params?.id}/courses/${params?.courseId}`}
          >
            <ArrowLeft className="size-4" />
            Back to Course
          </Link>
        </Button>
      </motion.div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Header */}
        <motion.div variants={fadeInUp}>
          <h1 className="font-sora text-3xl font-bold tracking-tight">
            Apply to Course
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Complete the form below to submit your application.
          </p>
        </motion.div>

        {/* Apply Type Toggle */}
        <motion.div variants={fadeInUp}>
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <p className="mr-2 text-sm font-medium text-muted-foreground">
                  Application Type
                </p>
                <div className="flex rounded-lg bg-muted p-1">
                  <button
                    type="button"
                    onClick={() => setApplyType("Normal")}
                    className={`flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium transition-all ${
                      applyType === "Normal"
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <FileText className="size-3.5" />
                    Normal
                  </button>
                  <button
                    type="button"
                    onClick={() => setApplyType("Quick")}
                    className={`flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium transition-all ${
                      applyType === "Quick"
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Zap className="size-3.5" />
                    Quick Apply
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Apply Lock Notice */}
        {isQuickLocked && (
          <motion.div variants={fadeInUp}>
            <Card className="border-dashed border-amber-500/40 bg-amber-500/5">
              <CardContent className="flex items-start gap-3 p-4">
                <Lock className="mt-0.5 size-5 text-amber-500" />
                <div>
                  <p className="font-medium text-foreground">
                    Quick apply is locked
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Log in as a student to auto-fill your profile and submit
                    faster.
                  </p>
                  <Button asChild className="mt-3" size="sm" variant="outline">
                    <Link href="/login">Login to unlock</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Step Progress */}
        <motion.div variants={fadeInUp}>
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                {steps.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStep(s.id)}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      step === s.id
                        ? "text-primary"
                        : step > s.id
                          ? "text-emerald-500"
                          : "text-muted-foreground"
                    }`}
                  >
                    <div
                      className={`flex size-8 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                        step === s.id
                          ? "bg-primary text-primary-foreground"
                          : step > s.id
                            ? "bg-emerald-500/15 text-emerald-500"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {step > s.id ? (
                        <CheckCircle2 className="size-4" />
                      ) : (
                        i + 1
                      )}
                    </div>
                    <span className="hidden sm:inline">{s.label}</span>
                  </button>
                ))}
              </div>
              {/* Progress bar */}
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full rounded-full bg-linear-to-r from-primary to-accent"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Form Steps */}
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step-0"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
                      <User className="size-5" />
                    </div>
                    <div>
                      <h2 className="font-semibold">Personal Information</h2>
                      <p className="text-xs text-muted-foreground">
                        Your contact and identity details
                      </p>
                    </div>
                    {applyType === "Quick" && canUseQuickApply && (
                      <Badge
                        variant="secondary"
                        className="ml-auto gap-1 text-xs"
                      >
                        <Zap className="size-3" />
                        Auto-filled
                      </Badge>
                    )}
                  </div>
                  <Separator className="mb-5" />
                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Full Name</Label>
                      <Input
                        value={mergedPayload.applicantFullName}
                        onChange={(e) =>
                          handleChange("applicantFullName", e.target.value)
                        }
                        disabled={applyType === "Quick" && canUseQuickApply}
                        placeholder="John Doe"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input
                        type="email"
                        value={mergedPayload.applicantEmail}
                        onChange={(e) =>
                          handleChange("applicantEmail", e.target.value)
                        }
                        disabled={applyType === "Quick" && canUseQuickApply}
                        placeholder="john@example.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Phone</Label>
                      <Input
                        value={mergedPayload.applicantPhone}
                        onChange={(e) =>
                          handleChange("applicantPhone", e.target.value)
                        }
                        disabled={applyType === "Quick" && canUseQuickApply}
                        placeholder="+1 234 567 890"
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
                    <div className="space-y-2 md:col-span-2">
                      <Label>Nationality</Label>
                      <Input
                        value={form.applicantNationality}
                        onChange={(e) =>
                          handleChange("applicantNationality", e.target.value)
                        }
                        placeholder="e.g. United States"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-500">
                      <FileText className="size-5" />
                    </div>
                    <div>
                      <h2 className="font-semibold">Education & Statement</h2>
                      <p className="text-xs text-muted-foreground">
                        Academic background and motivation
                      </p>
                    </div>
                  </div>
                  <Separator className="mb-5" />
                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Current Education</Label>
                      <Input
                        value={form.applicantCurrentEducation}
                        onChange={(e) =>
                          handleChange(
                            "applicantCurrentEducation",
                            e.target.value,
                          )
                        }
                        placeholder="e.g. High School, Bachelor in CS"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>GPA / Grade</Label>
                      <Input
                        value={form.applicantGpa}
                        onChange={(e) =>
                          handleChange("applicantGpa", e.target.value)
                        }
                        placeholder="e.g. 3.8 / 4.0"
                      />
                    </div>
                  </div>
                  <div className="mt-5 space-y-2">
                    <Label>Statement of Purpose</Label>
                    <Textarea
                      className="min-h-32 resize-y"
                      value={form.applicantStatement}
                      onChange={(e) =>
                        handleChange("applicantStatement", e.target.value)
                      }
                      placeholder="Why do you want to join this program? What are your goals?"
                    />
                  </div>
                  <div className="mt-5 space-y-2">
                    <Label>Document URLs (one per line)</Label>
                    <Textarea
                      className="min-h-24 resize-y"
                      value={form.applicantDocuments}
                      onChange={(e) =>
                        handleChange("applicantDocuments", e.target.value)
                      }
                      placeholder={
                        "https://.../cv.pdf\nhttps://.../transcript.pdf"
                      }
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-500">
                      <Send className="size-5" />
                    </div>
                    <div>
                      <h2 className="font-semibold">Review & Submit</h2>
                      <p className="text-xs text-muted-foreground">
                        Verify your details before submitting
                      </p>
                    </div>
                  </div>
                  <Separator className="mb-5" />

                  <div className="grid gap-4 text-sm md:grid-cols-2">
                    {[
                      {
                        label: "Full Name",
                        value: mergedPayload.applicantFullName,
                      },
                      { label: "Email", value: mergedPayload.applicantEmail },
                      { label: "Phone", value: mergedPayload.applicantPhone },
                      {
                        label: "Date of Birth",
                        value: form.applicantDateOfBirth,
                      },
                      {
                        label: "Nationality",
                        value: form.applicantNationality,
                      },
                      {
                        label: "Education",
                        value: form.applicantCurrentEducation,
                      },
                      { label: "GPA", value: form.applicantGpa },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-lg border border-border/50 bg-muted/30 p-3"
                      >
                        <p className="text-xs font-medium text-muted-foreground">
                          {item.label}
                        </p>
                        <p className="mt-0.5 font-medium text-foreground">
                          {item.value || "—"}
                        </p>
                      </div>
                    ))}
                    <div className="rounded-lg border border-border/50 bg-muted/30 p-3">
                      <p className="text-xs font-medium text-muted-foreground">
                        Apply Type
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        {applyType === "Quick" ? (
                          <Zap className="size-3.5 text-amber-500" />
                        ) : (
                          <FileText className="size-3.5 text-primary" />
                        )}
                        <span className="font-medium text-foreground">
                          {applyType}
                        </span>
                      </div>
                    </div>
                  </div>

                  {form.applicantStatement && (
                    <div className="mt-4 rounded-lg border border-border/50 bg-muted/30 p-3">
                      <p className="text-xs font-medium text-muted-foreground">
                        Statement of Purpose
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-foreground">
                        {form.applicantStatement}
                      </p>
                    </div>
                  )}

                  {mergedPayload.applicantDocuments.length > 0 && (
                    <div className="mt-4 rounded-lg border border-border/50 bg-muted/30 p-3">
                      <p className="text-xs font-medium text-muted-foreground">
                        Documents
                      </p>
                      <ul className="mt-1 space-y-1">
                        {mergedPayload.applicantDocuments.map((doc, i) => (
                          <li key={i} className="truncate text-sm text-primary">
                            {doc}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="border-destructive/40 bg-destructive/5">
              <CardContent className="flex items-center gap-2 p-4 text-sm text-destructive">
                <AlertCircle className="size-4 shrink-0" />
                {error}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Navigation Buttons */}
        <motion.div
          variants={fadeInUp}
          className="flex items-center justify-between"
        >
          <Button
            variant="outline"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="gap-1.5"
          >
            <ArrowLeft className="size-4" />
            Previous
          </Button>

          {step < steps.length - 1 ? (
            <Button
              onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
              className="gap-1.5"
            >
              Next
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || isQuickLocked}
              className="gap-1.5"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="size-4" />
                  Submit Application
                </>
              )}
            </Button>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
