"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AuthAlert } from "@/components/auth/auth-alert";
import {
  AUTH_INPUT_CLASS,
  AUTH_PRIMARY_BUTTON_CLASS,
  FormField,
} from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";

const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordForm() {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(values: ForgotPasswordValues) {
    setServerError(null);
    setSuccessMessage(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });

      if (error) {
        setServerError(error.message);
        return;
      }

      setSuccessMessage(
        `If an account exists for ${values.email}, a password reset link has been sent. Check your inbox.`
      );
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Unable to send reset email right now. Please try again."
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError ? <AuthAlert variant="error" message={serverError} /> : null}
      {successMessage ? (
        <AuthAlert variant="success" message={successMessage} />
      ) : null}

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

      <Button
        type="submit"
        disabled={isSubmitting}
        className={AUTH_PRIMARY_BUTTON_CLASS}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            <span>Sending reset link...</span>
          </>
        ) : (
          "Send reset link"
        )}
      </Button>

      <div className="text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1F3A5F] transition-colors hover:text-[#16A36A] sm:text-sm dark:text-slate-200 dark:hover:text-[#34D399]"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Log in</span>
        </Link>
      </div>
    </form>
  );
}
