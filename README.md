# Kernoly Blog

A modern content and admin platform built with Next.js and Supabase. This project provides a public blog experience with category browsing, article pages and an admin dashboard for content management, analytics, and AI-assisted post generation.

## Key Features

- Public blog pages with dynamic routes
- Supabase authentication for admin users
- Content management pages for posts and categories
- Analytics event tracking and dashboard metrics
- AI content generation integration
- Protected admin interface under `/admin`

## Tech Stack

- Next.js 14+ (App Router)
- TypeScript
- Supabase Auth + Postgres
- Tailwind CSS
- React Server Components
- Lucide icons

## Getting Started

1. Install dependencies:

```bash
pnpm install
```

2. Create your environment file:

```bash
cp .env.example .env.local
```

3. Configure Supabase values in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL="https://your-supabase-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-supabase-service-role-key"
OPENAI_API_KEY="your-openai-api-key"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="your-secure-password"
CRON_SECRET="your-cron-secret"
```

4. Run Supabase schema setup in the Supabase SQL editor:

- Open your project in the Supabase dashboard
- Go to **SQL Editor**
- Paste the contents of `supabase_schema.sql`
- Execute the script

5. Start the development server:

```bash
pnpm dev
```

6. Open the app:

- Public site: `http://localhost:3000`
- Admin login: `http://localhost:3000/admin/login`

## Supabase Auth & Admin Access

This app uses Supabase Auth for login. The login flow checks credentials against the `auth.users` table managed by Supabase.

### Create an admin user

1. In Supabase, go to **Authentication > Users**
2. Add a user with email and password
3. Optionally assign the user a role in `public.profiles`

### Promote a user to admin

Run this SQL in Supabase SQL editor:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'your-admin-email@example.com';
```

## Project Structure

- `app/` – Next.js pages and routes
- `app/admin/` – Admin dashboard and management pages
- `components/` – UI components
- `lib/supabase/` – Supabase client helpers
- `public/` – Static assets
- `supabase_schema.sql` – Database schema and policies

## Notes

- The admin portal is intentionally hidden from the public navbar.
- `auth.users` is managed by Supabase and not defined in `supabase_schema.sql`.
- Use `SUPABASE_SERVICE_ROLE_KEY` only on the server side.

## Deployment

For production, deploy on Vercel or any compatible hosting provider. Ensure your environment variables are set in the deployment platform.

### Recommended steps

1. Push your repository to GitHub
2. Connect the repo to Vercel
3. Add the same environment variables in Vercel project settings
4. Deploy the app

---

If you need help configuring Supabase or admin access, check the Supabase docs or contact the project maintainer.