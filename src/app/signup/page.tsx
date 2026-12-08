import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Sign up",
  description: "Create your WealthGrid account.",
};

export default function SignupPage() {
  return (
    <AuthShell
      title="Create your account"
      description="Start planning your finances and building smart FD ladders on WealthGrid."
    >
      <SignupForm />
    </AuthShell>
  );
}
