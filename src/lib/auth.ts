import { cache } from "react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseEnv, isDemoMode } from "@/lib/env";

export const DEMO_USER_EMAIL = "demo@docuvault.local";

/** Returns the Supabase auth user for the current session, or null. */
export async function getSupabaseUser(): Promise<SupabaseUser | null> {
  if (!getSupabaseEnv()) return null;

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user;
  } catch (error) {
    console.error("Failed to read Supabase session:", error);
    return null;
  }
}

/**
 * Mirrors the authenticated Supabase user into our Postgres `users` table so
 * documents/folders can be related with referential integrity.
 */
export async function ensureUserRecord(authUser: SupabaseUser) {
  const email = authUser.email ?? `${authUser.id}@users.docuvault.local`;
  const fullName =
    (authUser.user_metadata?.full_name as string | undefined)?.trim() ||
    (authUser.user_metadata?.name as string | undefined)?.trim() ||
    null;
  const avatarUrl = (authUser.user_metadata?.avatar_url as string | undefined) ?? null;

  const existingBySupabaseId = await prisma.user.findUnique({
    where: { supabaseId: authUser.id },
  });

  if (existingBySupabaseId) {
    // Keep locally-edited profile data when Supabase metadata is empty.
    const nextFullName = fullName ?? existingBySupabaseId.fullName;
    const nextAvatarUrl = avatarUrl ?? existingBySupabaseId.avatarUrl;

    if (
      existingBySupabaseId.email === email &&
      existingBySupabaseId.fullName === nextFullName &&
      existingBySupabaseId.avatarUrl === nextAvatarUrl
    ) {
      return existingBySupabaseId;
    }

    return prisma.user.update({
      where: { id: existingBySupabaseId.id },
      data: {
        email,
        fullName: nextFullName,
        avatarUrl: nextAvatarUrl,
      },
    });
  }

  // If the same email already exists (e.g. re-created auth user), re-link the
  // existing data instead of duplicating the account.
  const existingByEmail = await prisma.user.findUnique({ where: { email } });
  if (existingByEmail) {
    return prisma.user.update({
      where: { id: existingByEmail.id },
      data: {
        supabaseId: authUser.id,
        fullName: fullName ?? existingByEmail.fullName,
        avatarUrl: avatarUrl ?? existingByEmail.avatarUrl,
      },
    });
  }

  return prisma.user.create({
    data: { supabaseId: authUser.id, email, fullName, avatarUrl },
  });
}

/**
 * The database user for the current request. Cached per request so layout and
 * pages share a single lookup. Throws on database errors (handled by boundaries).
 */
export const getCurrentUser = cache(async () => {
  if (isDemoMode()) {
    try {
      return await prisma.user.upsert({
        where: { email: DEMO_USER_EMAIL },
        update: {},
        create: {
          supabaseId: "demo-user",
          email: DEMO_USER_EMAIL,
          fullName: "Aarav Mehta",
        },
      });
    } catch {
      // Concurrent first requests can race the upsert; fall back to the row.
      const existing = await prisma.user.findUnique({ where: { email: DEMO_USER_EMAIL } });
      if (existing) return existing;
      throw new Error("Could not initialise the demo user. Run `npm run demo:setup`.");
    }
  }

  const authUser = await getSupabaseUser();
  if (!authUser) return null;
  return ensureUserRecord(authUser);
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;
