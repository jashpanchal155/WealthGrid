"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2, MailCheck, User } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { cn } from "cn";
import { AuthAlert } from "@/components/auth/auth-alert";
import {
  AUTH_INPUT_CLASS,
  AUTH_PRIMARY_BUTTON_CLASS,
  FormField,
} from "@/components/auth/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { clearGuestCookie, enableGuestCookie } from "@/lib/auth/guest";
import { createClient } from "@/lib/supabase/client";

const signupSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Please enter your full name (at least 2 characters)."),
    email: z.string().trim().email("Please enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long."),
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type SignupValues = z.infer<typeof signupSchema>;

export function SignupForm() {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [confirmedEmail, setConfirmedEmail] = React.useState<string | null>(null);
  const [isEnteringGuest, setIsEnteringGuest] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: SignupValues) {
    setServerError(null);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          data: {
            full_name: values.fullName,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/`,
        },
      });

      if (error) {
        setServerError(error.message);
        return;
      }

      if (data.session) {
        clearGuestCookie();
        router.push("/");
        router.refresh();
        return;
      }

      setConfirmedEmail(values.email);
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Unable to create your account right now. Please try again."
      );
    }
  }

  function handleContinueAsGuest() {
    setIsEnteringGuest(true);
    enableGuestCookie();
    router.push("/");
    router.refresh();
  }

  if (confirmedEmail) {
    return (
      <div className="space-y-4 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-accent-growth/10 text-accent-growth">
          <MailCheck className="size-6" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-foreground">
            Check your email to confirm your account
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            We&apos;ve sent a confirmation link to{" "}
            <span className="font-medium text-foreground">{confirmedEmail}</span>.
            Click the link in your inbox to finish activating your account.
          </p>
        </div>
        <Link
          href="/login"
          className={cn(
            buttonVariants({ variant: "default" }),
            AUTH_PRIMARY_BUTTON_CLASS
          )}
        >
          Back to Log in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError ? <AuthAlert variant="error" message={serverError} /> : null}

      <FormField
        id="fullName"
        label="Full name"
        error={errors.fullName?.message}
      >
        <Input
          id="fullName"
          type="text"
          autoComplete="name"
          placeholder="Aarav Sharma"
          aria-invalid={Boolean(errors.fullName)}
          className={AUTH_INPUT_CLASS}
          {...register("fullName")}
        />
      </FormField>

      <FormField id="email" label="Email address" error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          className={AUTH_INPUT_CLASS}
          {...register("email")}
        />
      </FormField>

      <FormField
        id="password"
        label="Password"
        error={errors.password?.message}
      >
        <PasswordInput
          id="password"
          autoComplete="new-password"
          placeholder="Minimum 8 characters"
          aria-invalid={Boolean(errors.password)}
          {...register("password")}
        />
      </FormField>

      <FormField
        id="confirmPassword"
        label="Confirm password"
        error={errors.confirmPassword?.message}
      >
        <PasswordInput
          id="confirmPassword"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          aria-invalid={Boolean(errors.confirmPassword)}
          {...register("confirmPassword")}
        />
      </FormField>

      <Button
        type="submit"
        disabled={isSubmitting}
        className={AUTH_PRIMARY_BUTTON_CLASS}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            <span>Creating account...</span>
          </>
        ) : (
          "Create account"
        )}
      </Button>

      <p className="text-center text-xs text-slate-500 sm:text-sm dark:text-slate-400">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#16A36A] hover:underline dark:text-[#34D399]"
        >
          Log in
        </Link>
      </p>

      <div className="relative flex items-center py-0.5">
        <div className="flex-1 border-t border-slate-200 dark:border-[#223654]" />
        <span className="px-3 text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-400">
          or
        </span>
        <div className="flex-1 border-t border-slate-200 dark:border-[#223654]" />
      </div>

      <div className="space-y-1.5">
        <button
          type="button"
          onClick={handleContinueAsGuest}
          disabled={isSubmitting || isEnteringGuest}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#1F3A5F]/25 bg-slate-50/80 px-4 text-sm font-semibold text-[#1F3A5F] transition-all duration-200 hover:border-[#16A36A]/50 hover:bg-emerald-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A36A]/40 disabled:pointer-events-none disabled:opacity-60 dark:border-[#2A4266] dark:bg-[#16263F] dark:text-slate-100 dark:hover:border-[#34D399]/60 dark:hover:bg-[#1C3050]"
        >
          {isEnteringGuest ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Entering Guest Mode...</span>
            </>
          ) : (
            <>
              <User className="size-4 text-[#16A36A] dark:text-[#34D399]" />
              <span>Continue as Guest</span>
              <ArrowRight className="size-3.5 opacity-70" />
            </>
          )}
        </button>
        <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
          Full access to all calculators &middot; Nothing is saved
        </p>
      </div>
    </form>
  );
}
