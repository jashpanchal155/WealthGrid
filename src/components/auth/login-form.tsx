"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2, User } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { AuthAlert } from "@/components/auth/auth-alert";
import {
  AUTH_INPUT_CLASS,
  AUTH_PRIMARY_BUTTON_CLASS,
  FormField,
} from "@/components/auth/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { clearGuestCookie, enableGuestCookie } from "@/lib/auth/guest";
import { createClient } from "@/lib/supabase/client";

const REMEMBERED_EMAIL_KEY = "wealthgrid_remembered_email";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password."),
  rememberMe: z.boolean(),
});

type LoginValues = z.infer<typeof loginSchema>;

function formatAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Invalid email or password. Please check your credentials and try again.";
  }
  if (lower.includes("email not confirmed")) {
    return "Your email address is not confirmed yet. Please check your inbox for the confirmation link.";
  }
  return message;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackError = searchParams.get("error");

  const [serverError, setServerError] = React.useState<string | null>(
    callbackError === "auth_callback_failed"
      ? "Your verification link is invalid or has expired. Please try again."
      : null
  );
  const [isEnteringGuest, setIsEnteringGuest] = React.useState(false);

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  React.useEffect(() => {
    try {
      const savedEmail = window.localStorage.getItem(REMEMBERED_EMAIL_KEY);
      if (savedEmail) {
        setValue("email", savedEmail);
        setValue("rememberMe", true);
      }
    } catch {
      // Ignore storage access errors.
    }
  }, [setValue]);

  async function onSubmit(values: LoginValues) {
    setServerError(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error) {
        setServerError(formatAuthError(error.message));
        return;
      }

      try {
        if (values.rememberMe) {
          window.localStorage.setItem(REMEMBERED_EMAIL_KEY, values.email);
        } else {
          window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
        }
      } catch {
        // Ignore storage access errors.
      }

      clearGuestCookie();
      router.push("/");
      router.refresh();
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Unable to sign in right now. Please try again."
      );
    }
  }

  function handleContinueAsGuest() {
    setIsEnteringGuest(true);
    enableGuestCookie();
    router.push("/");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError ? <AuthAlert variant="error" message={serverError} /> : null}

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
          autoComplete="current-password"
          placeholder="Enter your password"
          aria-invalid={Boolean(errors.password)}
          {...register("password")}
        />
      </FormField>

      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <Controller
            name="rememberMe"
            control={control}
            render={({ field }) => (
              <Checkbox
                id="rememberMe"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(Boolean(checked))}
              />
            )}
          />
          <Label
            htmlFor="rememberMe"
            className="cursor-pointer text-xs font-normal text-slate-600 sm:text-sm dark:text-slate-300"
          >
            Remember me
          </Label>
        </div>

        <Link
          href="/forgot-password"
          className="font-medium text-[#1F3A5F] transition-colors hover:text-[#16A36A] dark:text-slate-200 dark:hover:text-[#34D399]"
        >
          Forgot password?
        </Link>
      </div>

      <Button
        type="submit"
        disabled={isSubmitting || isEnteringGuest}
        className={AUTH_PRIMARY_BUTTON_CLASS}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            <span>Signing in...</span>
          </>
        ) : (
          "Log in"
        )}
      </Button>

      <p className="text-center text-xs text-slate-500 sm:text-sm dark:text-slate-400">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="font-semibold text-[#16A36A] hover:underline dark:text-[#34D399]"
        >
          Sign up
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
