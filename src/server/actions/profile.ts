"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getSupabaseUser } from "@/lib/auth";
import { changePasswordSchema, profileSchema } from "@/lib/validations";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isDemoMode, isSupabaseConfigured } from "@/lib/env";

export interface SettingsActionState {
  error?: string;
  success?: string;
}

export async function updateProfileAction(
  _prevState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Your session expired. Please sign in again." };

  const parsed = profileSchema.safeParse({ fullName: formData.get("fullName") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Enter a valid name." };
  }

  try {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.updateUser({
        data: { full_name: parsed.data.fullName },
      });
      if (error) return { error: error.message };
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { fullName: parsed.data.fullName },
    });

    revalidatePath("/", "layout");
    return { success: "Profile updated successfully." };
  } catch (error) {
    console.error("Profile update failed:", error);
    return { error: "We couldn't update your profile. Please try again." };
  }
}

export async function changePasswordAction(
  _prevState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your password fields." };
  }

  if (!isSupabaseConfigured()) {
    return {
      error: isDemoMode()
        ? "Password changes are disabled in demo mode."
        : "Authentication is not configured.",
    };
  }

  const authUser = await getSupabaseUser();
  if (!authUser?.email) return { error: "Your session expired. Please sign in again." };

  const supabase = await createSupabaseServerClient();

  // Re-authenticate before changing the password.
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: authUser.email,
    password: parsed.data.currentPassword,
  });

  if (verifyError) {
    return { error: "Your current password is incorrect." };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.newPassword });
  if (error) {
    return { error: error.message };
  }

  return { success: "Password changed successfully." };
}
