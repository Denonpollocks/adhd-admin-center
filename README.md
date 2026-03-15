# Health App Backend (Application Platform Center)

Web-based admin dashboard for the Health app. **Two-project setup:** this app uses its **own** Supabase project (platform) for auth and platform data. App user data (profiles, signups) is fetched via Edge Functions that use the Health app Supabase project's **service role** key (server-side only).

## Stack

- **Vite** + **React** + **TypeScript**
- **Tailwind CSS** for styling
- **React Router** for routing
- **Supabase** (platform project) for auth, help_articles, support_tickets
- **Supabase Edge Functions** to read/update app project data (profiles) using app service role

## Setup

1. **Create the platform Supabase project**

   Create a **new** Supabase project (e.g. "health-app-platform") in the dashboard. This is separate from the Health app's project.

2. **Environment**

   Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

   Set:

   - `VITE_PLATFORM_SUPABASE_URL` – your **platform** project URL (the new project)
   - `VITE_PLATFORM_SUPABASE_ANON_KEY` – your **platform** project anon key

   Optional: `VITE_ADMIN_EMAILS` – comma-separated admin emails (if not using `admin_users` table).

   **Do not** put the Health app's Supabase URL or keys in the frontend. App data is accessed only via Edge Functions (see step 4).

3. **Database migrations (platform project only)**

   **Option A – Supabase CLI (recommended)**

   From the repo root (e.g. `health-app-backend/`):

   1. **Log in** (opens browser if needed):
      ```bash
      supabase login
      ```
   2. **Link** your **platform** project (use the project ref from the dashboard URL: `https://supabase.com/dashboard/project/<project-ref>`):
      ```bash
      supabase link --project-ref YOUR_PLATFORM_PROJECT_REF
      ```
   3. **Push migrations** (creates `admin_users`, `help_articles`, `support_tickets` on the linked project):
      ```bash
      supabase db push
      ```

   **Option B – Dashboard**

   Run the SQL in each file under `supabase/migrations/` in the platform project’s **SQL Editor** (in order).

   Migrations in `supabase/migrations/`:

   - `20250315000000_create_admin_users.sql` – admin allowlist (platform auth only)
   - `20250315000001_create_help_articles.sql` – help/FAQ articles
   - `20250315000002_create_support_tickets.sql` – support tickets (anon insert allowed for Contact Us from the Health app)

   Then add yourself as an admin: insert your **platform** user id into `admin_users` (create the user in the platform project's Auth first, then get the id from Authentication → Users).

4. **Edge Function secrets (platform project)**

   In the platform project: **Project → Edge Functions → Secrets**. Add:

   - `APP_SUPABASE_URL` – your **Health app** Supabase project URL
   - `APP_SUPABASE_SERVICE_ROLE_KEY` – your **Health app** project's **service_role** key (from Project → API)

   These are used by the Edge Functions to fetch and update app profiles. Never expose the service role key in the frontend.

   **Deploy the Edge Functions** (required for Dashboard and Users to load app data). From this repo, with the project linked:
   ```bash
   npm run supabase:deploy-functions
   ```
   Or: `npx supabase functions deploy --project-ref YOUR_PLATFORM_PROJECT_REF`.  
   If you see "Failed to send a request to the Edge Function" on the Dashboard, the functions are not deployed yet or the secrets above are missing.

5. **App project: remove old policy (if you had single-project before)**

   If you previously ran the old migration that added **"Admins can view all profiles"** on the **Health app** project's `profiles` table, remove it in the app project's SQL Editor:

   ```sql
   drop policy if exists "Admins can view all profiles" on public.profiles;
   ```

   With two projects, the platform never reads app data from the client; it uses Edge Functions with the app service role, so this policy is not needed.

6. **Install and run**

   ```bash
   npm install
   npm run dev
   ```

   Sign in with a user that exists in the **platform** project (and is in `admin_users` if you use that table). Dashboard and Users pages will load app data via the Edge Functions.

## Troubleshooting: "Edge Function returned a non-2xx status code"

The Dashboard/Users pages call Edge Functions that run on the **platform** project (Admin-Centre) and read the **Health app** project. If you see this error, check the following (the UI will show the function’s error message when possible, e.g. "Unauthorized" or "App Supabase not configured"):

1. **Secrets are in the correct project**  
   The secrets must be set in the **Admin-Centre** project (where the Edge Functions run), not in the Health app project.  
   Go to **Admin-Centre** → **Edge Functions** → **Secrets** (or **Project settings** → **Edge Functions**).

2. **Secret names are exact**  
   Use exactly: `APP_SUPABASE_URL` and `APP_SUPABASE_SERVICE_ROLE_KEY` (case-sensitive).

3. **Secret values**  
   - `APP_SUPABASE_URL`: your **Health app** project URL (e.g. `https://xxxx.supabase.co`).  
   - `APP_SUPABASE_SERVICE_ROLE_KEY`: your **Health app** project’s **service_role** (secret) key, not the publishable key.

4. **Redeploy after changing secrets**  
   After adding or updating secrets, redeploy the Edge Functions so they pick up the new values:  
   `npm run supabase:deploy-functions`

5. **Health app project has `profiles`**  
   The Health app Supabase project must have a `public.profiles` table (from the neathub migrations). The Edge Functions query this table with the service role key.

6. **401 Unauthorized**  
   If the function returns Unauthorized, your platform frontend must use the **Admin-Centre** URL and publishable key in `.env` (`VITE_PLATFORM_SUPABASE_URL`, `VITE_PLATFORM_SUPABASE_ANON_KEY`), and you must be signed in to the platform (Admin-Centre), not the Health app. Restart the dev server after changing `.env`, then sign out and sign in again.

## Pages

- **Dashboard** – Total users and tier breakdown (from app project via `get-app-stats`)
- **Users** – List profiles, filter by tier, search, edit tier (via `get-app-profiles` and `update-app-profile-tier`)
- **Billing** – Subscription tiers; Stripe placeholder
- **Help Center** – Help articles and support tickets (platform project)
- **Settings** – Env and Supabase Dashboard link

## Scripts

- `npm run dev` – Start dev server
- `npm run build` – Production build
- `npm run preview` – Preview production build
- `npm run supabase:login` – Log in to Supabase CLI (opens browser)
- `npm run supabase:link` – Link this repo to your platform project (set `SUPABASE_PROJECT_REF` or edit the script)
- `npm run supabase:push` – Push migrations to the linked project (creates tables)
- `npm run supabase:deploy-functions` – Deploy Edge Functions to the linked project (needed for Dashboard/Users)
