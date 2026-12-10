"use client";

import * as React from "react";
import { useActionState } from "react";
import { Check, UserRound } from "lucide-react";
import { changePasswordAction, updateProfileAction, type SettingsActionState } from "@/server/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthAlert } from "@/components/auth/auth-alert";

const initialState: SettingsActionState = {};

export function ProfileForm({
  fullName,
  email,
}: {
  fullName: string | null;
  email: string;
}) {
  const [state, formAction, isPending] = useActionState(updateProfileAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.error && <AuthAlert type="error">{state.error}</AuthAlert>}
      {state.success && <AuthAlert type="success">{state.success}</AuthAlert>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="fullName">Full name</Label>
          <Input
            id="fullName"
            name="fullName"
            defaultValue={fullName ?? ""}
            placeholder="Your name"
            maxLength={80}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="profileEmail">Email address</Label>
          <Input id="profileEmail" type="email" value={email} readOnly disabled />
          <p className="text-[11px] text-muted-foreground">
            Email changes are managed through your authentication provider.
          </p>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" loading={isPending}>
          {!isPending && <Check />} Save profile
        </Button>
      </div>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, formAction, isPending] = useActionState(changePasswordAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.error && <AuthAlert type="error">{state.error}</AuthAlert>}
      {state.success && <AuthAlert type="success">{state.success}</AuthAlert>}

      <div className="space-y-2">
        <Label htmlFor="currentPassword">Current password</Label>
        <Input
          id="currentPassword"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="newPassword">New password</Label>
          <Input
            id="newPassword"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm new password</Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] text-muted-foreground">
          Use at least 8 characters. You&apos;ll stay signed in after changing it.
        </p>
        <Button type="submit" variant="outline" loading={isPending}>
          {!isPending && <UserRound />} Update password
        </Button>
      </div>
    </form>
  );
}
