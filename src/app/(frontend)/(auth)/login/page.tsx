"use client";

import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { apiFetch, ApiError } from "@/lib/api";
import { AuthShell } from "@/components/shared/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoginUserDto } from "@/lib/validators/user.validator";

export default function LoginPage() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginUserDto>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: (values: LoginUserDto) =>
      apiFetch<{
        user?: {
          role?: "Student" | "University" | "Admin";
        };
      }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(values),
      }),
  });

  const onSubmit = async (values: LoginUserDto) => {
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

  return (
    <AuthShell
      title="Sign in"
      description="Pick up your shortlist and applications where you left off."
      footer={
        <>
          New to UniFy?{" "}
          <Link
            href="/register"
            className="font-medium text-primary hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {errors.root?.server?.message && (
                  <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {errors.root?.server?.message}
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
                      className="text-sm text-primary hover:underline"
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
                  size="lg"
                  className="w-full"
                  disabled={isSubmitting || loginMutation.isPending}
                >
                  {isSubmitting || loginMutation.isPending
                    ? "Signing in…"
                    : "Sign in"}
                </Button>
              </form>
    </AuthShell>
  );
}
