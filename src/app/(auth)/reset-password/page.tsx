import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPasswordPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-[1.7rem] font-bold tracking-tight">Choose a new password</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          You&apos;re verifying a password reset. Pick something strong that you haven&apos;t used
          before.
        </p>
      </div>
      <ResetPasswordForm />
    </div>
  );
}
