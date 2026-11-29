# Qodex — Developer Knowledge Hub

**Your Development Knowledge. One Workspace.**

A developer knowledge management platform built with React, Tailwind CSS and Supabase. Organize code snippets, technical notes, bookmarks and programming resources in one secure workspace.

---

## Overview

Developers constantly save code snippets, documentation links, API references and notes across scattered tools — browser bookmarks, text files, random gists, sticky notes. Nothing lives in one place, and almost none of it is searchable later.

**Qodex** solves this by giving every developer a single, secure, searchable workspace for:

- Reusable **code snippets** across 15 languages
- **Bookmarks** to docs, tutorials and tools
- **Technical notes** with Markdown-style formatting
- User-defined **categories** for organization
- A **favorites** hub across all resource types
- Optional **public sharing** of individual resources, with a community **Explore** feed

## Problem Statement

Knowledge developers accumulate while working — a clever snippet, a great Stack Overflow answer, a note on why a config flag matters — is usually lost the moment the browser tab closes. Qodex centralizes that knowledge behind real authentication and a real Postgres database, instead of scattered localStorage, browser bookmarks, or sticky notes.

## Features

- Email/password authentication via Supabase Auth: registration, login, logout, email verification, forgot/reset password, persistent sessions, protected routes
- Dashboard with real-time stats (snippets, bookmarks, notes, favorites), a category distribution chart, recent activity, and favorite resources
- Full CRUD for snippets, bookmarks and notes: create, edit, delete, favorite, tag, categorize, set visibility
- Global search across titles, descriptions, code and content, plus category/language/favorite filters
- User-scoped categories with custom colors and usage counts
- Public resource sharing with a logged-out-friendly Explore feed, enforced entirely through Postgres Row Level Security
- Responsive, dark, premium SaaS interface with consistent design tokens

## Technology Stack

**Frontend:** React 18, Vite, Tailwind CSS, React Router DOM, Lucide React, Recharts
**Backend:** Supabase (PostgreSQL, Auth, Row Level Security)
**Tooling:** Git, GitHub, Vercel

## Screenshots

> Add screenshots of the Dashboard, Snippets, Bookmarks, Notes and Explore pages here once deployed.

## Project Structure

```
qodex/
├── src/
│   ├── components/     # Sidebar, Navbar, ResourceCard, SearchBar, Modal, EmptyState, etc.
│   ├── pages/           # One page per route
│   ├── services/        # Supabase client + CRUD services per resource
│   ├── hooks/           # useAuth
│   ├── context/         # AuthContext
│   ├── routes/          # ProtectedRoute
│   └── utils/           # validators, formatDate
├── supabase/
│   └── schema.sql       # Full schema + RLS policies
└── .env.example
```

## Installation

```bash
git clone https://github.com/<your-username>/qodex.git
cd qodex
npm install
cp .env.example .env
```

Fill in `.env` with your Supabase project credentials (see below), then:

```bash
npm run dev
```

The app runs at `http://localhost:5173`.

## Supabase Configuration

1. Create a project at [supabase.com](https://supabase.com).
2. Go to **SQL Editor** and run the entire contents of `supabase/schema.sql`. This creates all tables, indexes, triggers and Row Level Security policies.
3. Go to **Authentication → Providers** and confirm Email is enabled.
4. Go to **Authentication → URL Configuration** and set:
   - **Site URL**: your deployed URL (e.g. `https://qodex.example.com`) or `http://localhost:5173` for local dev
   - **Redirect URLs**: add both `http://localhost:5173/*` (dev) and your production URL + `/*`
5. Go to **Project Settings → API** and copy the **Project URL** and **anon/public key** into your `.env`.

## Environment Variables

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | The **anon/public** key only — never the `service_role` secret key |

`.env` is git-ignored. Never commit real credentials.

## Database Schema

Five tables: `profiles`, `categories`, `snippets`, `bookmarks`, `notes`. Full definitions, indexes and triggers are in [`supabase/schema.sql`](./supabase/schema.sql). Highlights:

- UUID primary keys (`gen_random_uuid()`)
- Foreign keys to `auth.users` with `on delete cascade`
- `visibility` constrained to `'private' | 'public'` via `CHECK`
- GIN indexes on `tags` arrays for fast tag search
- `updated_at` auto-maintained via trigger
- A `handle_new_user` trigger auto-creates a `profiles` row on signup

## Row Level Security

RLS is enabled on every table. Policies enforce:

- A user can `SELECT`/`UPDATE`/`DELETE` only rows where `user_id = auth.uid()`
- A user can `INSERT` only rows where `user_id = auth.uid()` (no inserting on someone else's behalf)
- The `UPDATE` policy's `WITH CHECK` also requires `user_id = auth.uid()`, which blocks changing ownership of a row you already own
- A separate `SELECT` policy allows **anyone** (including anonymous visitors) to read rows where `visibility = 'public'`
- `categories` has no public-read policy, so categories always stay private to their owner
- `profiles` is readable by anyone (needed to show an author name on public resources) but writable only by its owner

Because this is enforced in Postgres itself, it holds even though the frontend only ever uses the public anon key.

## Deployment

### Frontend (Vercel)

1. Push this repo to GitHub.
2. Import the repo in [Vercel](https://vercel.com/new).
3. Framework preset: **Vite**.
4. Add environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel's project settings.
5. Deploy.

### Backend (Supabase)

Supabase is fully managed — no separate deployment step beyond running `schema.sql` once. After your Vercel domain is live, update Supabase's **Authentication → URL Configuration** with the production URL for both Site URL and Redirect URLs, so email verification and password reset links redirect correctly.

## Future Enhancements

- Supabase Storage-backed file attachments on snippets/notes
- Team workspaces with shared categories
- Snippet versioning/history
- Keyboard-first command palette
- Browser extension for one-click bookmark capture

---

Built with React, Tailwind CSS and Supabase.
