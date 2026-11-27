-- Run this once in Supabase → SQL Editor → New query → Run.

create table if not exists public.feedback (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  visit_id    text not null,
  kind        text not null,          -- opened | quiz | cake | wishes | reply | finished
  question    text,
  answer      text,
  preview     boolean not null default false,  -- true when YOU were testing with ?preview
  user_agent  text
);

create index if not exists feedback_created_at_idx on public.feedback (created_at desc);

-- Lock the table: RLS on, no policies. Only the server (service role key) can read/write.
alter table public.feedback enable row level security;

-- Her photo / voice replies go to a PRIVATE storage bucket called "replies".
-- The app creates it automatically the first time she sends one; this line does the same by hand.
insert into storage.buckets (id, name, public) values ('replies', 'replies', false)
on conflict (id) do nothing;
