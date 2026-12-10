-- ===========================================================================
-- DocuVault — Supabase setup (run in the Supabase SQL Editor)
-- ===========================================================================
-- This script:
--   1. Creates the private "documents" storage bucket with limits.
--   2. Adds storage RLS policies so users can only touch their own folder.
--   3. Enables RLS on app tables to block direct PostgREST access.
--
-- Prerequisite: apply the Prisma schema/migrations first so the tables exist.
-- Prisma connects with a privileged (owner) role and bypasses RLS, while app
-- authorization is enforced server-side. Enabling RLS denies direct anon-key
-- access to these tables as defence in depth.
-- ===========================================================================

-- ---------------------------------------------------------------------------
-- 1. Private storage bucket
-- ---------------------------------------------------------------------------
-- Object paths are "{auth.uid()}/{uuid}.{ext}".
-- Keep file_size_limit in sync with MAX_FILE_SIZE_BYTES (default 25 MB).
-- Update id/name if you use a different SUPABASE_STORAGE_BUCKET.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'documents',
  'documents',
  false,
  26214400,
  array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
    'text/plain'
  ]
)
on conflict (id) do update
set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------------
-- 2. Storage RLS policies (idempotent)
-- ---------------------------------------------------------------------------
drop policy if exists "docuvault_read_own_files"   on storage.objects;
drop policy if exists "docuvault_insert_own_files" on storage.objects;
drop policy if exists "docuvault_update_own_files" on storage.objects;
drop policy if exists "docuvault_delete_own_files" on storage.objects;

create policy "docuvault_read_own_files"
on storage.objects for select
to authenticated
using (
  bucket_id = 'documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "docuvault_insert_own_files"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "docuvault_update_own_files"
on storage.objects for update
to authenticated
using (
  bucket_id = 'documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "docuvault_delete_own_files"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

-- ---------------------------------------------------------------------------
-- 3. Lock down app tables from the Supabase REST API
-- ---------------------------------------------------------------------------
-- The Next.js server accesses these through Prisma with a trusted connection.
-- With RLS enabled and no permissive policies, anon/authenticated API requests
-- are denied. Do not FORCE RLS, or the Prisma owner connection would be
-- blocked too.

alter table if exists public.users     enable row level security;
alter table if exists public.folders   enable row level security;
alter table if exists public.documents enable row level security;

-- ---------------------------------------------------------------------------
-- Verification (optional)
-- ---------------------------------------------------------------------------
-- select id, name, public, file_size_limit from storage.buckets where id = 'documents';
-- select policyname, cmd from pg_policies where schemaname = 'storage' and tablename = 'objects';
-- select relname, relrowsecurity from pg_class where relname in ('users','folders','documents');
