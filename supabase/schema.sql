-- Nebula Kit database. Run once in Supabase: SQL Editor > New query > Run.

-- Approved administrators, by GitHub username (case-insensitive match is not needed; use the exact login).
create table if not exists admins (
  github_username text primary key
);

create table if not exists news (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 1 and 2000),
  published boolean not null default false,
  pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists releases (
  id bigint generated always as identity primary key,
  version text not null,
  platform text not null check (platform in ('windows', 'macos', 'linux', 'demo')),
  channel text not null check (channel in ('beta', 'stable', 'demo')),
  status text not null check (status in ('available', 'coming_soon', 'internal', 'hidden')),
  title text not null,
  url text,
  size text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists support_requests (
  id bigint generated always as identity primary key,
  token text not null check (char_length(token) between 1 and 64),
  telegram text,
  instagram text,
  message text not null check (char_length(message) between 1 and 1000),
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);

-- True when the signed-in GitHub account is in the admins table.
create or replace function is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from admins
    where github_username = (auth.jwt() -> 'user_metadata' ->> 'user_name')
  );
$$;

alter table admins enable row level security;  -- no policies: admins table is not readable through the API

alter table news enable row level security;
create policy "public reads published news" on news
  for select using (published);
create policy "admins manage news" on news
  for all to authenticated using (is_admin()) with check (is_admin());

alter table releases enable row level security;
create policy "public reads visible releases" on releases
  for select using (status <> 'hidden');
create policy "admins manage releases" on releases
  for all to authenticated using (is_admin()) with check (is_admin());

alter table support_requests enable row level security;
create policy "anyone can send a support request" on support_requests
  for insert to anon, authenticated with check (true);
create policy "admins read support requests" on support_requests
  for select to authenticated using (is_admin());
create policy "admins update support requests" on support_requests
  for update to authenticated using (is_admin()) with check (is_admin());

-- Replace with your GitHub username (the exact login, e.g. galarxleonov-dev).
insert into admins (github_username) values ('galarxleonov-dev')
  on conflict do nothing;

-- Starting content: the current Windows beta, so the Download button works from the database.
insert into releases (version, platform, channel, status, title, url, size, notes)
values ('1.2', 'windows', 'beta', 'available', 'Windows beta 1.2',
        'https://github.com/galarxleonov-dev/nebula-kit/releases/download/v1.2.0-beta/NebulaKit-beta-v1.2-setup.exe',
        '220', 'Asset library and local AI tools. Desktop and Start menu integration.');
