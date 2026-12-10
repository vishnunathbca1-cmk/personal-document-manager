"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft, KeyRound } from "lucide-react";
import { resetPasswordAction, type AuthActionState } from "@/server/actions/auth";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/auth/password-input";
import { AuthAlert } from "@/components/auth/auth-alert";

const initialState: AuthActionState = {};

export function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(resetPasswordAction, initialState);

  return (
    <form action={formAction} className="space-y-5">
      {state.error && <AuthAlert type="error">{state.error}</AuthAlert>}

      <div className="space-y-2">
        <Label htmlFor="password">New password</Label>
        <PasswordInput
          id="password"
          name="password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm new password</Label>
        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          placeholder="Repeat your new password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </div>

      <Button type="submit" variant="gradient" className="w-full" size="lg" loading={isPending}>
        {isPending ? "Updating…" : "Update password"}
        {!isPending && <KeyRound className="h-4 w-4" />}
      </Button>

      <Button asChild variant="ghost" className="w-full">
        <Link href="/login">
          <ArrowLeft className="h-4 w-4" /> Back to sign in
        </Link>
      </Button>
    </form>
  );
}
