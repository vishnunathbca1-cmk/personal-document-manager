"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft, Mail, Send } from "lucide-react";
import { forgotPasswordAction, type AuthActionState } from "@/server/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthAlert } from "@/components/auth/auth-alert";

const initialState: AuthActionState = {};

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(forgotPasswordAction, initialState);

  return (
    <form action={formAction} className="space-y-5">
      {state.error && <AuthAlert type="error">{state.error}</AuthAlert>}
      {state.success && <AuthAlert type="success">{state.success}</AuthAlert>}

      {!state.success && (
        <>
          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                className="pl-10"
                required
              />
            </div>
          </div>

          <Button type="submit" variant="gradient" className="w-full" size="lg" loading={isPending}>
            {isPending ? "Sending link…" : "Send reset link"}
            {!isPending && <Send className="h-4 w-4" />}
          </Button>
        </>
      )}

      <Button asChild variant="ghost" className="w-full">
        <Link href="/login">
          <ArrowLeft className="h-4 w-4" /> Back to sign in
        </Link>
      </Button>
    </form>
  );
}
