"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { ArrowRight, GraduationCap } from "lucide-react";
import type { RegisterUserDto } from "@/lib/validators/user.validator";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/ui/theme-toggle";

type RegisterFormValues = {
  username: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
};

type AccountTab = "student" | "university";

export default function RegisterPage() {
  const [accountTab, setAccountTab] = useState<AccountTab>("student");
  const [socialError, setSocialError] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    defaultValues: {
      username: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  const registerMutation = useMutation({
    mutationFn: (values: RegisterFormValues) => {
      const role: RegisterUserDto["role"] =
        accountTab === "university" ? "University" : "Student";

      return apiFetch<{ id?: string }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ ...values, role }),
      });
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setSocialError("");

    try {
      await registerMutation.mutateAsync(values);
      window.location.assign("/login");
    } catch (error) {
      if (error instanceof ApiError) {
        const payload = error.data as {
          errors?: { path: string[]; message: string }[];
          message?: string;
        };

        if (Array.isArray(payload.errors)) {
          payload.errors.forEach((err: { path: string[]; message: string }) => {
            const field = err.path?.[0];
            if (
              field === "username" ||
              field === "email" ||
              field === "phone" ||
              field === "password" ||
              field === "confirmPassword"
            ) {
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
      `${provider} sign-up is coming soon. Please create an account with the form.`,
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
              <Link href="/login">Sign in</Link>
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
          <div className="absolute inset-0 bg-linear-to-br from-accent/70 via-primary/35 to-primary/55" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.25),transparent_40%)]" />

          <div className="relative z-10 flex h-full flex-col justify-between p-10 text-white">
            <div className="inline-flex w-fit items-center rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
              Join UniFy today
            </div>
            <div className="space-y-4">
              <h1 className="text-4xl font-bold leading-tight">
                Create an account and start planning your next academic chapter.
              </h1>
              <p className="max-w-lg text-sm text-white/90 sm:text-base">
                Whether you are a student or a university team, manage
                everything in one cohesive platform.
              </p>
            </div>
          </div>
        </section>

        <section className="flex items-center">
          <Card className="w-full overflow-hidden rounded-3xl border border-border/70 bg-card/80 shadow-xl shadow-black/5 backdrop-blur-xl dark:shadow-black/30">
            <CardHeader className="space-y-2">
              <CardTitle className="text-2xl">Create your account</CardTitle>
              <CardDescription>
                Choose your role and complete your profile details.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <Tabs
                defaultValue="student"
                value={accountTab}
                onValueChange={(value) => setAccountTab(value as AccountTab)}
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="student">Student</TabsTrigger>
                  <TabsTrigger value="university">University</TabsTrigger>
                </TabsList>

                <TabsContent value="student" className="mt-0 space-y-4">
                  <p className="text-xs text-muted-foreground">
                    Student accounts can browse, compare, and apply to
                    universities.
                  </p>
                </TabsContent>

                <TabsContent value="university" className="mt-0 space-y-4">
                  <p className="text-xs text-muted-foreground">
                    University accounts can manage courses, applications, and
                    profile details.
                  </p>
                </TabsContent>
              </Tabs>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {(errors.root?.server?.message || socialError) && (
                  <div className="rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {errors.root?.server?.message || socialError}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="username">
                    {accountTab === "university"
                      ? "Organization name"
                      : "Username"}
                  </Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder={
                      accountTab === "university"
                        ? "Global Tech University"
                        : "johndoe"
                    }
                    {...register("username", {
                      required: "Username is required",
                    })}
                    className={
                      errors.username?.message ? "border-destructive" : ""
                    }
                  />
                  {errors.username?.message && (
                    <p className="text-sm text-destructive">
                      {errors.username.message}
                    </p>
                  )}
                </div>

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
                  <Label htmlFor="phone">Phone (optional)</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+1234567890"
                    {...register("phone")}
                    className={
                      errors.phone?.message ? "border-destructive" : ""
                    }
                  />
                  {errors.phone?.message && (
                    <p className="text-sm text-destructive">
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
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

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    {...register("confirmPassword", {
                      required: "Please confirm your password",
                      validate: (value, formValues) =>
                        value === formValues.password ||
                        "Passwords do not match",
                    })}
                    className={
                      errors.confirmPassword?.message
                        ? "border-destructive"
                        : ""
                    }
                  />
                  {errors.confirmPassword?.message && (
                    <p className="text-sm text-destructive">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting || registerMutation.isPending}
                >
                  {isSubmitting || registerMutation.isPending
                    ? "Creating account..."
                    : "Create account"}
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
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-medium text-primary hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
