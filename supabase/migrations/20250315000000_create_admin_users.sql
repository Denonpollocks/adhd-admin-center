-- Admin users: only listed users can access the backend platform.
-- Add admins via Supabase Dashboard (SQL or Table Editor with service role).
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.admin_users enable row level security;

-- Users can only see if they themselves are an admin (for access check).
create policy "Users can check own admin status"
  on public.admin_users for select
  using (auth.uid() = user_id);

-- No insert/update/delete from client; add admins via Dashboard or service role.
-- App data (profiles) lives in the app Supabase project; platform fetches it via Edge Functions.
