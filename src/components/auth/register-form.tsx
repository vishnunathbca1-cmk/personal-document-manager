"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowRight, Mail, User } from "lucide-react";
import { registerAction, type AuthActionState } from "@/server/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/auth/password-input";
import { AuthAlert } from "@/components/auth/auth-alert";

const initialState: AuthActionState = {};

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(registerAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.error && <AuthAlert type="error">{state.error}</AuthAlert>}
      {state.success && <AuthAlert type="success">{state.success}</AuthAlert>}

      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <div className="relative">
          <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
          <Input
            id="fullName"
            name="fullName"
            placeholder="Alex Morgan"
            autoComplete="name"
            className="pl-10"
            required
          />
        </div>
      </div>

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
        <Label htmlFor="password">Password</Label>
        <PasswordInput
          id="password"
          name="password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          minLength={8}
          required
        />
        <p className="text-[11px] text-muted-foreground">Use 8 or more characters.</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm password</Label>
        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          placeholder="Repeat your password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </div>

      <Button
        type="submit"
        variant="gradient"
        className="mt-2 w-full"
        size="lg"
        loading={isPending}
      >
        {isPending ? "Creating your vault…" : "Create free account"}
        {!isPending && <ArrowRight className="h-4 w-4" />}
      </Button>

      <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
        By creating an account you agree to keep your account credentials safe. Your documents are
        private and accessible only to you.
      </p>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
