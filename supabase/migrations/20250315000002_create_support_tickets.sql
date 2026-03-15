-- Support tickets from "Contact Us" in the Health app.
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  subject text not null default '',
  message text not null default '',
  status text not null default 'open' check (status in ('open', 'in_progress', 'closed')),
  created_at timestamptz not null default now()
);

alter table public.support_tickets enable row level security;

-- Authenticated platform users can insert (own user_id or null); anon can insert for Contact Us from Health app.
create policy "Users can insert support tickets"
  on public.support_tickets for insert
  with check (user_id is null or auth.uid() = user_id);

create policy "Anon can insert support tickets for Contact Us"
  on public.support_tickets for insert
  with check (user_id is null);

create policy "Users can view own support tickets"
  on public.support_tickets for select
  using (auth.uid() = user_id);

-- Admins can view all tickets and update status.
create policy "Admins can view all support tickets"
  on public.support_tickets for select
  using (auth.uid() in (select user_id from public.admin_users));

create policy "Admins can update support tickets"
  on public.support_tickets for update
  using (auth.uid() in (select user_id from public.admin_users));
