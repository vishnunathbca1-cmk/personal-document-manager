"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ensureUserRecord } from "@/lib/auth";
import { isDemoMode, isSupabaseConfigured } from "@/lib/env";
import { getAppOrigin } from "@/lib/app-url";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validations";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AuthActionState {
  error?: string;
  success?: string;
}

const NOT_CONFIGURED =
  "Authentication is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your environment.";

const DB_NOT_READY =
  "We signed you in but couldn't prepare your vault. Please make sure the database schema has been applied (see README) and try again.";

function firstIssue(error: { issues: { message: string }[] }): string {
  return error.issues[0]?.message ?? "Please check the details and try again.";
}

function friendlyAuthError(message: string): string {
  const normalized = message.toLowerCase();
  if (normalized.includes("invalid login credentials")) return "Incorrect email or password.";
  if (normalized.includes("email not confirmed")) {
    return "Please confirm your email address first. Check your inbox for the confirmation link.";
  }
  if (normalized.includes("user already registered")) {
    return "An account with this email already exists. Try signing in instead.";
  }
  if (normalized.includes("rate limit") || normalized.includes("too many")) {
    return "Too many attempts. Please wait a minute and try again.";
  }
  if (normalized.includes("password should be")) return message;
  return message;
}

function safeNext(raw: FormDataEntryValue | null): string {
  const value = typeof raw === "string" ? raw : "";
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  return "/dashboard";
}

/** Ensures the user exists in Postgres. Signs out and returns false if it fails. */
async function provisionUser(supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>) {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;
    await ensureUserRecord(user);
    return true;
  } catch (error) {
    console.error("Could not provision user in Postgres:", error);
    await supabase.auth.signOut();
    return false;
  }
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) return { error: firstIssue(parsed.error) };
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) return { error: friendlyAuthError(error.message) };

  const provisioned = await provisionUser(supabase);
  if (!provisioned) return { error: DB_NOT_READY };

  revalidatePath("/", "layout");
  redirect(safeNext(formData.get("next")));
}

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) return { error: firstIssue(parsed.error) };
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED };

  const origin = await getAppOrigin();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
      data: { full_name: parsed.data.fullName },
    },
  });

  if (error) return { error: friendlyAuthError(error.message) };

  // Email confirmation is enabled — the user must confirm before signing in.
  if (!data.session) {
    return {
      success: `Almost there! We sent a confirmation link to ${parsed.data.email}. Open it to activate your vault.`,
    };
  }

  const provisioned = await provisionUser(supabase);
  if (!provisioned) return { error: DB_NOT_READY };

  revalidatePath("/", "layout");
  redirect("/dashboard?welcome=1");
}

export async function forgotPasswordAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED };

  const origin = await getAppOrigin();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });

  if (error) return { error: friendlyAuthError(error.message) };

  return {
    success:
      "If an account exists for that email, a password reset link is on its way. Check your inbox (and spam folder).",
  };
}

export async function resetPasswordAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) return { error: firstIssue(parsed.error) };
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED };

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      error: "This reset link has expired. Request a new password reset email and try again.",
    };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: friendlyAuthError(error.message) };

  revalidatePath("/", "layout");
  redirect("/dashboard?passwordUpdated=1");
}

export async function signOutAction() {
  if (isDemoMode()) {
    // Demo mode has no real session to end.
    redirect("/");
  }
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  revalidatePath("/", "layout");
  redirect("/login");
}
