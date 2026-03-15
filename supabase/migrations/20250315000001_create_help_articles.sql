-- Help articles / FAQs for the help center.
create table if not exists public.help_articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  content text not null default '',
  category text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.help_articles enable row level security;

-- Public can read published articles only.
create policy "Public can view published help articles"
  on public.help_articles for select
  using (published = true);

-- Admins can do everything (select all, insert, update, delete).
create policy "Admins can view all help articles"
  on public.help_articles for select
  using (auth.uid() in (select user_id from public.admin_users));

create policy "Admins can insert help articles"
  on public.help_articles for insert
  with check (auth.uid() in (select user_id from public.admin_users));

create policy "Admins can update help articles"
  on public.help_articles for update
  using (auth.uid() in (select user_id from public.admin_users));

create policy "Admins can delete help articles"
  on public.help_articles for delete
  using (auth.uid() in (select user_id from public.admin_users));

-- Trigger: set updated_at on update
create or replace function public.set_help_articles_updated_at()
returns trigger as $$
begin
  new.updated_at := now();
  return new;
end;
$$ language plpgsql;

create trigger help_articles_updated_at
  before update on public.help_articles
  for each row execute function public.set_help_articles_updated_at();
