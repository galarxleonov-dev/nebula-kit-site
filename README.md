# Nebula Kit — website

TanStack Start (React 19, Tailwind 4) website for Nebula Kit, with a Supabase backend
and a GitHub-protected admin panel at `/admin`.

## 1. Set up Supabase

1. Create a project at supabase.com.
2. Open **SQL Editor**, paste `supabase/schema.sql`, and run it once.
   Replace `galarxleonov-dev` in the `admins` insert with your GitHub login.
3. **Authentication → Providers → GitHub**: enable it. You need a GitHub OAuth App
   (github.com/settings/developers) with the callback URL Supabase shows you.
4. **Authentication → URL Configuration**: set Site URL to your live address and add
   `https://your-domain/admin` to Redirect URLs. Add `http://localhost:3000/admin` too for local testing.
5. **Project Settings → API**: copy the Project URL and the anon (publishable) key.

## 2. Run locally

    cp .env.example .env.local     # then paste your Supabase URL and anon key
    npm install
    npm run dev                    # http://localhost:3000

## 3. Publish

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your host's environment
variables **before building** (Vite writes them into the site at build time), then run:

    npm run build
    npm start                      # serves on port 3000; use the host's PORT if it sets one

## Admin panel

Sign in at `/admin` with the GitHub account listed in the `admins` table. Other GitHub
accounts see "Access denied". Editing news and releases and handling support requests
all write to Supabase; the database rules reject writes from anyone else.

## Not connected yet

- Support tokens (the codes users receive for free downloads).
- Screenshot uploads on the support form.
- Requirements editing in the release form.

## Layout

- `src/routes/` — `__root.tsx`, `index.tsx` (public page), `admin.tsx`
- `src/lib/content.ts` — all database reads and writes
- `src/lib/auth.ts` — GitHub sign-in and admin check
- `src/lib/supabase.ts` — Supabase client
- `src/lib/nebula-data.ts` — fallback Windows download link and platform cards
- `supabase/schema.sql` — tables and access rules
