"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { ArrowRight, GraduationCap } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ui/theme-toggle";

type LoginFormValues = {
  email: string;
  password: string;
};

export default function LoginPage() {
  const [socialError, setSocialError] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: (values: LoginFormValues) =>
      apiFetch<{
        user?: {
          role?: "Student" | "University" | "Admin";
        };
      }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(values),
      }),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setSocialError("");

    try {
      const data = await loginMutation.mutateAsync(values);
      const role = data?.user?.role;

      if (role === "Admin") {
        window.location.assign("/dashboard/admin");
      } else if (role === "University") {
        window.location.assign("/dashboard/university");
      } else {
        window.location.assign("/dashboard");
      }
    } catch (error) {
      if (error instanceof ApiError) {
        const payload = error.data as {
          errors?: { path: string[]; message: string }[];
          message?: string;
        };

        if (Array.isArray(payload.errors)) {
          payload.errors.forEach((err: { path: string[]; message: string }) => {
            const field = err.path?.[0];
            if (field === "email" || field === "password") {
              setError(field, { type: "server", message: err.message });
            }
          });
          return;
        }

        if (typeof payload.message === "string" && payload.message) {
          setError("root.server", {
            type: "server",
            message: payload.message,
          });
          return;
        }
      }

      setError("root.server", {
        type: "server",
        message: "Something went wrong. Please try again.",
      });
    }
  };

  const handleSocialClick = (provider: "Google" | "GitHub") => {
    setSocialError(
      `${provider} sign-in is coming soon. Please use email and password for now.`,
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-xl bg-linear-to-br from-primary/90 to-accent/90 text-primary-foreground shadow-md shadow-primary/30">
              <GraduationCap className="size-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight">UniFy</span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" asChild>
              <Link href="/register">Create account</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-7xl grid-cols-1 gap-6 p-4 sm:p-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8 lg:p-8">
        <section className="relative hidden overflow-hidden rounded-3xl border border-border/70 bg-card lg:block">
          <Image
            src="/photo-1541339907198-e08756dedf3f.avif"
            alt="University campus"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-linear-to-br from-primary/70 via-primary/40 to-accent/35" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.25),transparent_40%)]" />

          <div className="relative z-10 flex h-full flex-col justify-between p-10 text-white">
            <div className="inline-flex w-fit items-center rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
              Your future starts here
            </div>
            <div className="space-y-4">
              <h1 className="text-4xl font-bold leading-tight">
                Sign in and continue your university discovery journey.
              </h1>
              <p className="max-w-lg text-sm text-white/90 sm:text-base">
                Shortlist institutions, compare programs, and manage your
                applications from one modern platform.
              </p>
            </div>
          </div>
        </section>

        <section className="flex items-center">
          <Card className="w-full overflow-hidden rounded-3xl border border-border/70 bg-card/80 shadow-xl shadow-black/5 backdrop-blur-xl dark:shadow-black/30">
            <CardHeader className="space-y-2">
              <CardTitle className="text-2xl">Welcome back</CardTitle>
              <CardDescription>
                Sign in with your email and password.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {(errors.root?.server?.message || socialError) && (
                  <div className="rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {errors.root?.server?.message || socialError}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    {...register("email", { required: "Email is required" })}
                    className={
                      errors.email?.message ? "border-destructive" : ""
                    }
                  />
                  {errors.email?.message && (
                    <p className="text-sm text-destructive">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <Link
                      href="/forgot-password"
                      className="text-xs text-primary hover:underline sm:text-sm"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    {...register("password", {
                      required: "Password is required",
                    })}
                    className={
                      errors.password?.message ? "border-destructive" : ""
                    }
                  />
                  {errors.password?.message && (
                    <p className="text-sm text-destructive">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting || loginMutation.isPending}
                >
                  {isSubmitting || loginMutation.isPending
                    ? "Signing in..."
                    : "Sign in"}
                  <ArrowRight className="size-4" />
                </Button>
              </form>

              <div className="my-5">
                <Separator />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => handleSocialClick("Google")}
                >
                  Google
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => handleSocialClick("GitHub")}
                >
                  GitHub
                </Button>
              </div>

              <p className="mt-5 text-center text-sm text-muted-foreground">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-medium text-primary hover:underline"
                >
                  Sign up
                </Link>
              </p>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
