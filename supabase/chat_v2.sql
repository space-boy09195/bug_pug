-- Run in Supabase SQL Editor after enabling Anonymous Sign-ins.
-- This migration creates an isolated private inbox; no existing chat is copied.
begin;
create table if not exists public.private_messages (
 id uuid primary key default gen_random_uuid(),
 sender_id uuid not null references auth.users(id) on delete cascade,
 recipient_id uuid not null references auth.users(id) on delete cascade,
 sender_name text not null check(char_length(sender_name) between 1 and 18),
 recipient_name text not null check(char_length(recipient_name) between 1 and 18),
 content text not null check(char_length(btrim(content)) between 1 and 120),
 created_at timestamptz not null default now(),
 check(sender_id <> recipient_id)
);
alter table public.private_messages enable row level security;
revoke all on public.private_messages from anon, authenticated;
grant select on public.private_messages to authenticated;
grant insert(sender_id,recipient_id,sender_name,recipient_name,content) on public.private_messages to authenticated;
drop policy if exists private_read on public.private_messages;
create policy private_read on public.private_messages for select to authenticated using ((select auth.uid())=sender_id or (select auth.uid())=recipient_id);
drop policy if exists private_send on public.private_messages;
create policy private_send on public.private_messages for insert to authenticated with check ((select auth.uid())=sender_id and sender_id<>recipient_id);
create index if not exists private_sender_idx on public.private_messages(sender_id,created_at desc);
create index if not exists private_recipient_idx on public.private_messages(recipient_id,created_at desc);
-- Legacy public message history is no longer used by the frontend.
-- Prevent direct API reads/writes of old public messages without deleting data.
revoke all on public.messages from anon, authenticated;
commit;
