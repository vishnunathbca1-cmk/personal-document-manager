import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-[1.7rem] font-bold tracking-tight">Forgot your password?</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Enter the email associated with your vault and we&apos;ll send you a secure link to choose
          a new password.
        </p>
      </div>
      <ForgotPasswordForm />
    </div>
  );
}
