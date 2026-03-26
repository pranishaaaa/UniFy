"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { apiFetch, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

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
    <div className="min-h-screen flex">
      {/* Left Side - University Background */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('/university-bg.jpg')`,
          }}
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-linear-to-br from-primary-600/90 via-primary-700/90 to-primary-800/90" />

        {/* Content Overlay */}
        <div className="relative z-10 flex flex-col p-12 text-white">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 hover:opacity-90 transition-opacity w-fit"
          >
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
              <span className="text-2xl">🎓</span>
            </div>
            <span className="text-2xl font-bold">UniFy</span>
          </Link>

          {/* Main Content */}
          <div className="space-y-6 mt-auto mb-auto">
            <h1 className="text-4xl xl:text-5xl font-bold leading-tight">
              Welcome Back to Your Academic Journey
            </h1>
            <p className="text-lg text-white/90 max-w-md">
              Continue exploring thousands of universities and find the perfect
              path to achieve your educational dreams.
            </p>

            {/* Stats */}
            <div className="flex gap-8 pt-4">
              <div>
                <div className="text-3xl font-bold">10,000+</div>
                <div className="text-white/70 text-sm">Universities</div>
              </div>
              <div>
                <div className="text-3xl font-bold">150+</div>
                <div className="text-white/70 text-sm">Countries</div>
              </div>
              <div>
                <div className="text-3xl font-bold">1M+</div>
                <div className="text-white/70 text-sm">Students</div>
              </div>
            </div>
          </div>

          {/* Decorative Elements */}
          <div className="flex items-center gap-4 mt-8">
            <div className="flex -space-x-3">
              <div className="w-10 h-10 rounded-full bg-linear-to-r from-primary-300 to-primary-500 border-2 border-white/30" />
              <div className="w-10 h-10 rounded-full bg-linear-to-r from-accent-400 to-accent-600 border-2 border-white/30" />
              <div className="w-10 h-10 rounded-full bg-linear-to-r from-secondary-300 to-secondary-500 border-2 border-white/30" />
            </div>
            <p className="text-sm text-white/80">
              Join thousands of students making informed decisions
            </p>
          </div>
        </div>

        {/* Decorative Shapes */}
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute -top-20 -right-20 w-60 h-60 bg-white/10 rounded-full blur-2xl" />
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-background">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <Link
            href="/"
            className="flex lg:hidden items-center gap-3 mb-8 hover:opacity-90 transition-opacity w-fit"
          >
            <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-xl">🎓</span>
            </div>
            <span className="text-xl font-bold text-foreground">UniFy</span>
          </Link>

          <Card className="border-0 shadow-none lg:border lg:shadow-sm">
            <CardHeader className="space-y-1 px-0 lg:px-6">
              <CardTitle className="text-2xl font-bold">Sign in</CardTitle>
              <CardDescription>
                Enter your credentials to access your account
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0 lg:px-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {(errors.root?.server?.message || socialError) && (
                  <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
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
                  className="w-full"
                  disabled={isSubmitting || loginMutation.isPending}
                >
                  {isSubmitting || loginMutation.isPending ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Signing in...
                    </span>
                  ) : (
                    "Sign in"
                  )}
                </Button>
              </form>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Or continue with
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => handleSocialClick("Google")}
                >
                  <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Google
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => handleSocialClick("GitHub")}
                >
                  <svg
                    className="w-4 h-4 mr-2"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                  </svg>
                  GitHub
                </Button>
              </div>
            </CardContent>
            <CardFooter className="px-0 lg:px-6">
              <p className="text-sm text-muted-foreground text-center w-full">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="text-primary font-medium hover:underline"
                >
                  Sign up
                </Link>
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
