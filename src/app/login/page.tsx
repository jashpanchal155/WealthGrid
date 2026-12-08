import * as React from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Log in",
  description: "Sign in to your WealthGrid account.",
};

export default function LoginPage() {
  return (
    <AuthShell>
      <React.Suspense
        fallback={<div className="h-56 animate-pulse rounded-lg bg-muted/50" />}
      >
        <LoginForm />
      </React.Suspense>
    </AuthShell>
  );
}
