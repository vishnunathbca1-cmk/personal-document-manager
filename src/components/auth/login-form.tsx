"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { loginAction, type AuthActionState } from "@/server/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/auth/password-input";
import { AuthAlert } from "@/components/auth/auth-alert";

const initialState: AuthActionState = {};

export function LoginForm({
  next = "/dashboard",
  initialError,
}: {
  next?: string;
  initialError?: string;
}) {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);
  const error = state.error ?? initialError;

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="next" value={next} />

      {error && <AuthAlert type="error">{error}</AuthAlert>}
      {state.success && <AuthAlert type="success">{state.success}</AuthAlert>}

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

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-primary hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <PasswordInput
          id="password"
          name="password"
          placeholder="Your password"
          autoComplete="current-password"
          required
        />
      </div>

      <Button type="submit" variant="gradient" className="w-full" size="lg" loading={isPending}>
        {isPending ? "Signing in…" : "Sign in"}
        {!isPending && <ArrowRight className="h-4 w-4" />}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        New to DocuVault?{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
