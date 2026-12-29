"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import type { RegisterUserDto } from "@/lib/validators/user.validator";
import { apiFetch, ApiError } from "@/lib/api";
import { AuthShell } from "@/components/shared/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type AccountTab = "student" | "university";

export function RegisterForm({ initialTab }: { initialTab: AccountTab }) {
  const [accountTab, setAccountTab] = useState<AccountTab>(initialTab);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterUserDto>({
    defaultValues: {
      username: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      universityName: "",
      universityLocation: "",
    },
    shouldUnregister: true,
  });

  const registerMutation = useMutation({
    mutationFn: (values: RegisterUserDto) => {
      const role: RegisterUserDto["role"] =
        accountTab === "university" ? "University" : "Student";

      return apiFetch<{ id?: string }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ ...values, role }),
      });
    },
  });

  const onSubmit = async (values: RegisterUserDto) => {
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
              field === "confirmPassword" ||
              field === "universityName" ||
              field === "universityLocation"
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

  return (
    <AuthShell
      title="Create your account"
      description="Free for students. Universities can review applications and message applicants."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-primary hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <Tabs
        value={accountTab}
        onValueChange={(value) => setAccountTab(value as AccountTab)}
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="student">Student</TabsTrigger>
          <TabsTrigger value="university">University</TabsTrigger>
        </TabsList>

        <TabsContent value="student" className="mt-0 space-y-4">
          <p className="mb-6 text-sm text-muted-foreground">
            Student accounts can browse, compare, and apply to universities.
          </p>
        </TabsContent>

        <TabsContent value="university" className="mt-0 space-y-4">
          <p className="mb-6 text-sm text-muted-foreground">
            University accounts can review applications, reply to students and
            see their listing.
          </p>
        </TabsContent>
      </Tabs>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {errors.root?.server?.message && (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {errors.root?.server?.message}
          </div>
        )}

        {accountTab === "university" && (
          <>
            <div className="space-y-2">
              <Label htmlFor="universityName">University name</Label>
              <Input
                id="universityName"
                placeholder="Global Tech University"
                {...register("universityName", {
                  required: "University name is required",
                })}
                className={errors.universityName ? "border-destructive" : ""}
              />
              {errors.universityName?.message && (
                <p className="text-sm text-destructive">
                  {errors.universityName.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="universityLocation">Location</Label>
              <Input
                id="universityLocation"
                placeholder="Region, Country"
                {...register("universityLocation", {
                  required: "Location is required",
                })}
                className={
                  errors.universityLocation ? "border-destructive" : ""
                }
              />
              {errors.universityLocation?.message && (
                <p className="text-sm text-destructive">
                  {errors.universityLocation.message}
                </p>
              )}
            </div>
          </>
        )}

        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            type="text"
            placeholder={
              accountTab === "university" ? "global_tech" : "johndoe"
            }
            {...register("username", {
              required: "Username is required",
            })}
            className={errors.username?.message ? "border-destructive" : ""}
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
            className={errors.email?.message ? "border-destructive" : ""}
          />
          {errors.email?.message && (
            <p className="text-sm text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone (optional)</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="+1234567890"
            {...register("phone")}
            className={errors.phone?.message ? "border-destructive" : ""}
          />
          {errors.phone?.message && (
            <p className="text-sm text-destructive">{errors.phone.message}</p>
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
            className={errors.password?.message ? "border-destructive" : ""}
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
                value === formValues.password || "Passwords do not match",
            })}
            className={
              errors.confirmPassword?.message ? "border-destructive" : ""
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
          size="lg"
          className="w-full"
          disabled={isSubmitting || registerMutation.isPending}
        >
          {isSubmitting || registerMutation.isPending
            ? "Creating account…"
            : "Create account"}
        </Button>
      </form>
    </AuthShell>
  );
}
