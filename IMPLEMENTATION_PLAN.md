# Workforce Intern Performance Platform — Implementation Plan

> Executable, phased plan for Claude Sonnet. Read the locked spec in conversation before starting. Do not begin implementation until each phase is approved.

---

## Project lock

- **Stack:** Next.js 14 App Router (TypeScript), Supabase (DB + Auth + Storage via MCP only), shadcn/ui + Tailwind, Recharts, React built-in state, Vercel.
- **Supabase project:** ref `esqiejtunsjyqkoquzzy` (org `innternship`, region ap-south-1, PG 17).
- **Roles:** `INTERN`, `MANAGER`, `DIRECTOR`.
- **Theme:** dark only. Palette: bg `#0a0a0a`, surface `#111111`, border `#1f1f1f`, text `#e5e5e5`, muted `#6b6b6b`, accent `#3b82f6`, success `#22c55e`, warning `#f59e0b`, danger `#ef4444`.
- **Features locked:** 11 original + 12 intern-focused = **23 total** (see conversation spec).

## Coverage strategy (UI vs functional depth)

**Goal:** every one of the 23 features renders in the UI. DB + full functionality only for the "core" features. Non-core features ship as UI-complete with a thin functional shell (real reads where cheap, simulated data only where the back-end would require disproportionate work for POC).

### Tier A — Full DB + full functionality (must work end-to-end)
1. Auth + profiles + roles (Phase 3)
2. Role-aware dashboard (Phase 4)
3. Projects + members + tasks + kanban + task drawer + comments (Phase 5a)
4. Daily updates: submit, history, links, attachments (Phase 5b)
5. Reviews: queue + split review + points + remarks (Phase 5c)
6. Blockers: raise + track + resolve (Phase 5d)
7. Performance page (own + `[userId]`) — scoring computed from real data (Phase 5e)
8. Settings + avatar upload (Phase 5g)
9. Cohorts + cohort_members + milestones (Phase 6.5)
10. Weekly mentor check-in (Phase 6.4)
11. Auto-flagging / risk signals (Phase 6.6) — real query against real tables
12. Hire/no-hire recommendation (Phase 6.10)
13. Notifications (Phase 7.6) — trigger-driven, real
14. Intern profile card (Phase 6.1) — composed from real queries
15. Engagement events logging + heatmap (Phase 6.9) — trigger-driven, real

### Tier B — UI complete + thin functional shell (real reads, lighter aggregations)
16. Analytics 3 tabs (Phase 5f) — real queries for KPIs; chart aggregations use simple SQL groupings, no materialized views
17. Cohort grid traffic light (Phase 6.3) — trend computed client-side from real `daily_updates` + `reviews`
18. Comparative analytics / skill radar (Phase 6.7) — averages from `weekly_checkins`; no statistical smoothing
19. Auto-computed scorecard (Phase 6.2) — pure function over real data, fixed weights (no admin UI to tune weights)

### Tier C — UI complete + minimal back-end (acceptable POC simulation)
20. Peer & self review (Phase 6.8) — table + form work; **no automatic milestone trigger**, mentor manually opens the round
21. Exec quick-review `/exec` (Phase 6.11) — real intern data, real KPIs; "mark reviewed" persists, no keyboard-shortcut polish required
22. Final report export (Phase 6.12) — server-rendered HTML route + `window.print()`; no PDF library, no email send
23. Engagement heatmap visual polish (Phase 6.9) — real events, but if event volume is low during POC, supplement display with a `(demo)` indicator

> **Rule:** never ship a feature as "fake static UI". Tier C still reads/writes the DB — only the surrounding automation/polish is trimmed.

---

## Global rules (apply to every phase)

- All DB work via Supabase MCP. No `.sql` migration files committed.
- One file = one concern. Feature-folder layout under `src/features/`.
- Comments only when *why* is non-obvious. No top-of-file boilerplate.
- No new deps without explicit approval. Locked deps only.
- After every phase: list files changed, schema diff, manual verification steps, open questions → wait for approval.
- Stop conditions: `npm run build` fail, `tsc --noEmit` fail, RLS verification mismatch, MCP error → stop, surface, do not patch around.

---

## Phase 1 — Foundation

**Goal:** scaffold Next.js, deps, Tailwind, shadcn, env, Supabase clients, base folder structure.

### 1.1 Initialize Next.js project
- **Path:** repo root `C:\Users\gaur3\Desktop\Projects\INTERNSHIP\`
- **Action:** run `npx create-next-app@latest . --typescript --tailwind --app --src-dir --import-alias "@/*" --no-eslint`. Accept defaults for routing.
- **Acceptance:** `package.json`, `next.config.ts`, `tsconfig.json`, `src/app/layout.tsx`, `src/app/page.tsx` exist. `npm run dev` boots on `http://localhost:3000`.
- **Deps:** none.

### 1.2 Add `.gitignore` entries
- **Path:** `.gitignore`
- **Action:** ensure `.env.local`, `.env`, `.mcp.json`, `node_modules`, `.next` are listed.
- **Acceptance:** `git check-ignore .mcp.json` returns `.mcp.json`.
- **Deps:** 1.1.

### 1.3 Install runtime deps
- **Path:** `package.json`
- **Action:** `npm install @supabase/supabase-js @supabase/ssr lucide-react recharts date-fns zod react-hook-form @hookform/resolvers clsx tailwind-merge class-variance-authority`
- **Acceptance:** all packages resolve, no peer warnings blocking install.
- **Deps:** 1.1.

### 1.4 Install dev deps
- **Path:** `package.json`
- **Action:** `npm install -D @types/node`
- **Acceptance:** installs cleanly.
- **Deps:** 1.1.

### 1.5 Initialize shadcn/ui
- **Path:** `components.json`, `src/components/ui/`
- **Action:** `npx shadcn@latest init` → choose: TypeScript yes, style "default", base color "neutral", CSS variables yes, components alias `@/components`, utils alias `@/lib/utils`.
- **Acceptance:** `components.json` exists, `src/lib/utils.ts` exists, `tailwind.config.ts` updated.
- **Deps:** 1.3.

### 1.6 Add shadcn primitives
- **Path:** `src/components/ui/*`
- **Action:** `npx shadcn@latest add button input label card dialog sheet toast sonner tabs table select textarea checkbox radio-group dropdown-menu avatar badge separator skeleton alert-dialog form progress`
- **Acceptance:** each component file exists in `src/components/ui/`.
- **Deps:** 1.5.

### 1.7 Configure Tailwind dark theme tokens
- **Path:** `src/app/globals.css`
- **Action:** override CSS vars to enforce dark palette from the locked color list. Set `--background: 10 10 10`, `--card: 17 17 17`, `--border: 31 31 31`, `--foreground: 229 229 229`, `--muted-foreground: 107 107 107`, `--primary: 59 130 246`. Force `dark` class on `<html>` in root layout.
- **Acceptance:** running `npm run dev` shows dark background; shadcn `Button` renders with blue accent.
- **Deps:** 1.6.

### 1.8 Fonts (Geist)
- **Path:** `src/app/layout.tsx`
- **Action:** import `Geist` from `next/font/google`, apply to `<body>`. Set `lang="en"`, `className="dark"` on `<html>`.
- **Acceptance:** font loads in browser devtools network tab.
- **Deps:** 1.1.

### 1.9 Env template
- **Path:** `.env.local.example` (committed), `.env.local` (gitignored, user fills)
- **Action:** define keys: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Fetch values via `mcp__supabase__get_project_url` and `mcp__supabase__get_publishable_keys` for project `esqiejtunsjyqkoquzzy`.
- **Acceptance:** `.env.local.example` exists with placeholder values; `.env.local` exists with real values; both contain no secrets in git.
- **Deps:** 1.2.

### 1.10 Supabase browser client
- **Path:** `src/lib/supabase/client.ts`
- **Action:** export `createBrowserSupabaseClient()` using `@supabase/ssr` `createBrowserClient`. Read env vars. Return typed client (types added in Phase 2).
- **Acceptance:** imports without error. Calling from a client component yields a client object.
- **Edge cases:** throw clear error if env vars missing at import time.
- **Deps:** 1.3, 1.9.

### 1.11 Supabase server client
- **Path:** `src/lib/supabase/server.ts`
- **Action:** export `createServerSupabaseClient()` using `@supabase/ssr` `createServerClient`, wiring `cookies()` from `next/headers`.
- **Acceptance:** importable from server components and route handlers without runtime error.
- **Edge cases:** handle missing cookie store gracefully.
- **Deps:** 1.3, 1.9.

### 1.12 Folder skeleton
- **Path:** create directories `src/features/`, `src/components/layout/`, `src/lib/supabase/`, `src/lib/auth/`, `src/lib/scoring/`, `src/hooks/`.
- **Action:** create empty `.gitkeep` files or initial index.ts placeholders only where a real file is added in later phases.
- **Acceptance:** directory tree matches plan.
- **Deps:** 1.1.

### 1.13 Utility: cn
- **Path:** `src/lib/utils.ts` (already created by shadcn init)
- **Action:** verify `cn(...inputs)` exists using `clsx` + `tailwind-merge`.
- **Acceptance:** import works.
- **Deps:** 1.5.

### Phase 1 verification
- `npm run dev` boots, root page renders with dark background and Geist font.
- `tsc --noEmit` passes.
- All paths in 1.1–1.13 exist.
- Output files-changed list and wait for approval.

---

## Phase 2 — Database schema + RLS

**Goal:** create every table, RLS policy, index, seed via Supabase MCP. Generate types.

### Schema overview (table list)

1. `profiles` — user profile + role
2. `cohorts` — intern cohort/program (variable length)
3. `cohort_members` — intern ↔ cohort + mentor + start/end date
4. `milestones` — per-cohort milestone definitions
5. `milestone_completions` — intern progress per milestone
6. `projects` — work projects
7. `project_members` — project ↔ user
8. `tasks` — kanban tasks
9. `task_comments` — task discussion thread
10. `daily_updates` — intern submissions
11. `update_links` — N links per update
12. `update_attachments` — N files per update
13. `reviews` — manager review of an update (points + remarks + decision)
14. `blockers` — raised blockers
15. `weekly_checkins` — mentor rubric check-in
16. `peer_reviews` — peer/self ratings at milestone
17. `hire_recommendations` — end-of-program signal
18. `notifications` — in-app notifications
19. `engagement_events` — fine-grained event log for heatmap

### 2.1 Enable extensions
- **Action:** via `apply_migration` enable `pgcrypto` (uuid), `pg_trgm` (search).
- **Acceptance:** `list_extensions` shows both installed.

### 2.2 Enum types
- **Action:** create enums: `user_role` (`intern`,`manager`,`director`), `project_status` (`active`,`completed`,`on_hold`), `project_priority` (`low`,`medium`,`high`), `task_status` (`todo`,`in_progress`,`in_review`,`done`), `task_priority` (`low`,`medium`,`high`), `update_status` (`pending`,`approved`,`needs_revision`,`rejected`), `blocker_type` (`technical`,`access`,`dependency`,`other`), `blocker_status` (`open`,`in_progress`,`resolved`), `hire_signal` (`strong_hire`,`hire`,`lean_no`,`no_hire`).
- **Acceptance:** `execute_sql` `SELECT typname FROM pg_type WHERE typname IN (...)` returns all 9.

### 2.3 Table: `profiles`
- **Columns:** `id uuid PK references auth.users on delete cascade`, `full_name text not null`, `email text not null unique`, `role user_role not null default 'intern'`, `department text`, `avatar_url text`, `created_at timestamptz default now()`, `updated_at timestamptz default now()`.
- **Indexes:** `(role)`, `(department)`.
- **RLS:** enable. Policies: `select` — all authenticated read all profiles (needed for assignee dropdowns). `update` — user can update own row (`auth.uid() = id`). Director can update any role; manager cannot change roles.
- **Trigger:** on `auth.users` insert → insert profile with default role `intern`, name from `raw_user_meta_data->>'full_name'`, email from `email`.

### 2.4 Table: `cohorts`
- **Columns:** `id uuid PK default gen_random_uuid()`, `name text not null`, `start_date date not null`, `end_date date not null`, `program_length_weeks int generated always as (ceil((end_date - start_date)::numeric / 7)) stored`, `created_by uuid references profiles(id)`, `created_at timestamptz default now()`.
- **RLS:** select for all authenticated. Insert/update/delete: director only.
- **Index:** `(start_date, end_date)`.

### 2.5 Table: `cohort_members`
- **Columns:** `id uuid PK default gen_random_uuid()`, `cohort_id uuid references cohorts(id) on delete cascade`, `intern_id uuid references profiles(id) on delete cascade`, `mentor_id uuid references profiles(id)`, `start_date date not null`, `end_date date not null`, `created_at timestamptz default now()`, unique `(cohort_id, intern_id)`.
- **Indexes:** `(intern_id)`, `(mentor_id)`, `(cohort_id)`.
- **RLS:** select — intern sees own row; mentor sees rows where `mentor_id = auth.uid()`; director sees all. Insert/update/delete: director only.

### 2.6 Table: `milestones`
- **Columns:** `id uuid PK`, `cohort_id uuid references cohorts(id) on delete cascade`, `name text not null`, `description text`, `due_week int not null check (due_week >= 1)`, `order_index int not null`, `created_at timestamptz default now()`.
- **Index:** `(cohort_id, order_index)`.
- **RLS:** select — any cohort member + their mentor + director. Insert/update/delete: director, manager (if mentor of cohort).

### 2.7 Table: `milestone_completions`
- **Columns:** `id uuid PK`, `milestone_id uuid references milestones(id) on delete cascade`, `intern_id uuid references profiles(id) on delete cascade`, `completed_at timestamptz`, `notes text`, unique `(milestone_id, intern_id)`.
- **RLS:** select — intern self, mentor, director. Update: mentor of intern, director.

### 2.8 Table: `projects`
- **Columns:** `id uuid PK`, `name text not null`, `description text`, `status project_status default 'active'`, `priority project_priority default 'medium'`, `due_date date`, `created_by uuid references profiles(id)`, `created_at timestamptz default now()`, `updated_at timestamptz default now()`.
- **Indexes:** `(status)`, `(due_date)`.
- **RLS:** select — any member of project + manager + director. Insert: manager, director. Update/delete: project creator, director.

### 2.9 Table: `project_members`
- **Columns:** `id uuid PK`, `project_id uuid references projects(id) on delete cascade`, `user_id uuid references profiles(id) on delete cascade`, `added_at timestamptz default now()`, unique `(project_id, user_id)`.
- **Indexes:** `(user_id)`, `(project_id)`.
- **RLS:** select — own membership + manager/director sees all. Insert/delete: manager, director.

### 2.10 Table: `tasks`
- **Columns:** `id uuid PK`, `project_id uuid references projects(id) on delete cascade`, `title text not null`, `description text`, `status task_status default 'todo'`, `priority task_priority default 'medium'`, `assignee_id uuid references profiles(id)`, `due_date date`, `created_by uuid references profiles(id)`, `created_at timestamptz default now()`, `updated_at timestamptz default now()`.
- **Indexes:** `(project_id, status)`, `(assignee_id, status)`, `(due_date)`.
- **RLS:** select — project member + manager + director. Insert/update: project members (any), manager, director. Delete: creator, manager, director.

### 2.11 Table: `task_comments`
- **Columns:** `id uuid PK`, `task_id uuid references tasks(id) on delete cascade`, `author_id uuid references profiles(id)`, `body text not null`, `created_at timestamptz default now()`.
- **Index:** `(task_id, created_at)`.
- **RLS:** select — project member + manager + director. Insert: same. Update/delete: author only.

### 2.12 Table: `daily_updates`
- **Columns:** `id uuid PK`, `intern_id uuid references profiles(id) on delete cascade`, `task_id uuid references tasks(id)`, `work_done text not null check (length(work_done) >= 10)`, `next_day_plan text`, `hours_spent numeric(4,2) check (hours_spent >= 0 and hours_spent <= 24)`, `has_blocker boolean default false`, `status update_status default 'pending'`, `submitted_at timestamptz default now()`, `for_date date default current_date`.
- **Indexes:** `(intern_id, for_date desc)`, `(status)`, partial unique `(intern_id, for_date)` to prevent duplicate same-day submissions.
- **RLS:** select — intern self, mentor, director. Insert: intern self only. Update: intern self (only if still pending), mentor (status only).

### 2.13 Table: `update_links`
- **Columns:** `id uuid PK`, `update_id uuid references daily_updates(id) on delete cascade`, `url text not null check (url ~* '^https?://')`, `label text`.
- **Index:** `(update_id)`.
- **RLS:** inherit from update.

### 2.14 Table: `update_attachments`
- **Columns:** `id uuid PK`, `update_id uuid references daily_updates(id) on delete cascade`, `storage_path text not null`, `file_name text not null`, `mime_type text`, `size_bytes int`.
- **Index:** `(update_id)`.
- **RLS:** inherit from update.

### 2.15 Table: `reviews`
- **Columns:** `id uuid PK`, `update_id uuid references daily_updates(id) on delete cascade unique`, `reviewer_id uuid references profiles(id)`, `decision update_status not null check (decision in ('approved','needs_revision','rejected'))`, `points int not null check (points >= 0 and points <= 10)`, `remarks text not null check (length(remarks) >= 1)`, `created_at timestamptz default now()`.
- **Index:** `(reviewer_id, created_at desc)`.
- **RLS:** select — intern owning the update, mentor, director. Insert: mentor of intern, director. Update: reviewer self (within 24h), director.
- **Trigger:** after insert → update `daily_updates.status` to `decision`.

### 2.16 Table: `blockers`
- **Columns:** `id uuid PK`, `raised_by uuid references profiles(id) on delete cascade`, `task_id uuid references tasks(id)`, `title text not null`, `type blocker_type not null`, `description text not null`, `status blocker_status default 'open'`, `resolved_at timestamptz`, `resolved_by uuid references profiles(id)`, `created_at timestamptz default now()`.
- **Indexes:** `(status)`, `(raised_by)`.
- **RLS:** select — raiser, mentor of raiser, director. Insert: any authenticated. Update: raiser, mentor, director.

### 2.17 Table: `weekly_checkins`
- **Columns:** `id uuid PK`, `intern_id uuid references profiles(id) on delete cascade`, `mentor_id uuid references profiles(id)`, `week_of date not null`, `technical_rating int check (technical_rating between 1 and 5)`, `communication_rating int check (communication_rating between 1 and 5)`, `ownership_rating int check (ownership_rating between 1 and 5)`, `learning_velocity_rating int check (learning_velocity_rating between 1 and 5)`, `notes text`, `created_at timestamptz default now()`, unique `(intern_id, week_of)`.
- **Index:** `(intern_id, week_of desc)`.
- **RLS:** select — intern, mentor, director. Insert/update: mentor of intern, director.

### 2.18 Table: `peer_reviews`
- **Columns:** `id uuid PK`, `subject_id uuid references profiles(id) on delete cascade`, `reviewer_id uuid references profiles(id) on delete cascade`, `milestone_id uuid references milestones(id) on delete cascade`, `is_self boolean default false`, `technical_rating int check (1..5)`, `collaboration_rating int check (1..5)`, `comments text`, `created_at timestamptz default now()`, unique `(subject_id, reviewer_id, milestone_id)`.
- **RLS:** select — subject, mentor of subject, director. Insert: reviewer self.

### 2.19 Table: `hire_recommendations`
- **Columns:** `id uuid PK`, `intern_id uuid references profiles(id) on delete cascade`, `recommender_id uuid references profiles(id)`, `signal hire_signal not null`, `justification text not null check (length(justification) >= 20)`, `created_at timestamptz default now()`, unique `(intern_id, recommender_id)`.
- **RLS:** select — director, mentor (own recs only), intern (no — kept private). Insert: mentor of intern, director.

### 2.20 Table: `notifications`
- **Columns:** `id uuid PK`, `recipient_id uuid references profiles(id) on delete cascade`, `kind text not null`, `payload jsonb not null`, `read_at timestamptz`, `created_at timestamptz default now()`.
- **Index:** `(recipient_id, read_at, created_at desc)`.
- **RLS:** select/update — recipient self. Insert: service role only (via triggers/functions).

### 2.21 Table: `engagement_events`
- **Columns:** `id uuid PK`, `actor_id uuid references profiles(id) on delete cascade`, `kind text not null`, `target_table text`, `target_id uuid`, `occurred_at timestamptz default now()`.
- **Index:** `(actor_id, occurred_at desc)`, `(kind)`.
- **RLS:** select — actor self, mentor of actor, director. Insert: any authenticated (own events only via `actor_id = auth.uid()` check).

### 2.22 Storage bucket
- **Action:** create bucket `update-attachments` (private). RLS: select if `auth.uid()` matches owning update's `intern_id` or is mentor/director. Insert: intern self into path `<intern_id>/<update_id>/<filename>`.

### 2.23 Triggers
- `handle_new_user()` → on `auth.users` insert, create profile row.
- `set_updated_at()` generic → on update of `profiles`, `projects`, `tasks` → set `updated_at = now()`.
- `apply_review_to_update()` → on `reviews` insert, update parent `daily_updates.status`.
- `log_engagement()` → on insert into `daily_updates`, `task_comments`, `blockers` → insert into `engagement_events`.

### 2.24 RLS helper functions
- `is_director()` returns bool: `(select role = 'director' from profiles where id = auth.uid())`.
- `is_manager()` returns bool.
- `is_mentor_of(intern uuid)` returns bool.
- Used inside policies to keep them readable.

### 2.25 Seed reference data
- Insert 1 sample cohort `Summer 2026 Interns` for testing, with 4 milestones (Onboarding wk2, First PR wk4, Mid-review wk6, Final wk12).
- Do **not** seed user data — created via auth flow in Phase 3.

### 2.26 Generate TypeScript types
- **Action:** `mcp__supabase__generate_typescript_types` → write output to `src/lib/supabase/types.ts`.
- **Action:** export `Database` type. Update `client.ts` and `server.ts` to use `createBrowserClient<Database>` / `createServerClient<Database>`.
- **Acceptance:** `tsc --noEmit` passes; autocomplete works on table names.

### 2.27 RLS verification
For each table, run via `execute_sql`:
```sql
-- example pattern
set local role authenticated;
set local request.jwt.claims = '{"sub":"<intern_uuid>","role":"authenticated"}';
select * from daily_updates; -- should only return own rows
```
Document one verification query per role × table in plan output. Stop if any policy allows or denies wrongly.

### Phase 2 verification
- `list_tables` shows all 19 tables.
- `get_advisors` (type `security`) returns no critical findings.
- `types.ts` compiles.
- Files-changed list output, wait for approval.

---

## Phase 3 — Auth + Role guard

**Goal:** login, register, session-aware server helpers, route protection.

### 3.1 Auth helper module
- **Path:** `src/lib/auth/session.ts`
- **Exports:** `getSession()`, `getProfile()`, `requireAuth()`, `requireRole(role: UserRole | UserRole[])` — server-side, uses server Supabase client.
- **Acceptance:** calling `requireAuth()` in a server component redirects to `/login` if no session.

### 3.2 Role guard component
- **Path:** `src/components/layout/RoleGuard.tsx`
- **Props:** `allow: UserRole[]`, `children`. Reads profile via context; renders children only if role allowed.
- **Acceptance:** renders nothing + redirect when role mismatch; renders children when allowed.

### 3.3 Profile context
- **Path:** `src/features/auth/profile-context.tsx`
- **Action:** client-side context provider holding `{ user, profile }`. Hydrated from server component prop.
- **Acceptance:** `useProfile()` hook returns current profile inside dashboard layout.

### 3.4 Middleware
- **Path:** `src/middleware.ts`
- **Action:** refresh Supabase session cookies via `@supabase/ssr` `updateSession`. Redirect unauthenticated users hitting `(dashboard)` routes to `/login`.
- **Acceptance:** visiting `/dashboard` while logged out → 307 to `/login`.

### 3.5 Login page
- **Path:** `src/app/(auth)/login/page.tsx`, `src/features/auth/components/LoginForm.tsx`, `src/features/auth/actions/sign-in.ts`
- **Action:** centered card, email + password, server action calling `supabase.auth.signInWithPassword`. zod schema validates email + min-8 password.
- **Edge cases:** wrong creds → toast "Invalid email or password". Unconfirmed email → toast "Please confirm your email". Network error → generic retry toast.
- **Acceptance:** valid login → redirect `/dashboard`.

### 3.6 Register page
- **Path:** `src/app/(auth)/register/page.tsx`, `src/features/auth/components/RegisterForm.tsx`, `src/features/auth/actions/sign-up.ts`
- **Action:** name + email + password + confirm. Server action calls `supabase.auth.signUp` with `data: { full_name }`. Profile row created via trigger 2.23.
- **Edge cases:** duplicate email, weak password (zod), passwords mismatch, signup disabled.
- **Acceptance:** valid signup → redirect `/dashboard` (or `/login` if email confirmation required).

### 3.7 Sign-out action
- **Path:** `src/features/auth/actions/sign-out.ts`
- **Action:** server action, calls `supabase.auth.signOut()`, redirects `/login`.
- **Acceptance:** button in sidebar footer triggers it.

### 3.8 Auth layout
- **Path:** `src/app/(auth)/layout.tsx`
- **Action:** centered flex container, dark bg. No sidebar.
- **Acceptance:** login + register render inside this layout.

### Phase 3 verification
- Manual: register new user → row appears in `profiles` with role `intern`.
- Manual: log out + log in works.
- Middleware blocks unauthenticated `/dashboard`.

---

## Phase 4 — Shared shell

**Goal:** dashboard layout (sidebar + topbar), role-aware nav, toast provider, primitives.

### 4.1 Dashboard layout
- **Path:** `src/app/(dashboard)/layout.tsx`
- **Action:** server component. Calls `requireAuth()`, fetches profile, passes into `ProfileProvider`. Renders `<Sidebar />` + `<Topbar />` + `<main>`.
- **Acceptance:** all `(dashboard)/*` routes render with shell.

### 4.2 Sidebar
- **Path:** `src/components/layout/Sidebar.tsx`, `src/components/layout/nav-config.ts`
- **Action:** 220px fixed, dark surface. Nav items conditionally rendered by role (per spec). Active item: `bg-[#1a1a1a]` + `border-l-2 border-blue-500`. Bottom: avatar + name + role badge.
- **Acceptance:** intern does not see "Reviews" or "Analytics"; manager sees no "Daily Updates" in nav; director sees all.

### 4.3 Topbar
- **Path:** `src/components/layout/Topbar.tsx`
- **Action:** 56px, page title slot, notifications bell with unread count, avatar dropdown (settings, sign out).
- **Acceptance:** title prop renders; bell shows count from `notifications` table where `read_at is null`.

### 4.4 Toast provider
- **Path:** `src/app/layout.tsx`
- **Action:** mount `<Toaster />` from `sonner`. Export helper `src/lib/ui/toast.ts` wrapping `toast.success/error/info`.
- **Acceptance:** triggering toast from any client component shows it bottom-right.

### 4.5 Empty state primitive
- **Path:** `src/components/ui/empty-state.tsx`
- **Action:** props `{ icon, title, description, action }`. Centered layout.
- **Acceptance:** renders matching design spec.

### 4.6 Page header primitive
- **Path:** `src/components/layout/PageHeader.tsx`
- **Action:** `<h1>` 24px semibold + optional subtitle + optional right-aligned actions slot.
- **Acceptance:** used by all dashboard pages.

### 4.7 Status badge primitive
- **Path:** `src/components/ui/status-badge.tsx`
- **Action:** props `{ color: 'green'|'amber'|'red'|'blue'|'gray', label }`. Dot + text pill.
- **Acceptance:** reused across tasks, blockers, updates.

### Phase 4 verification
- `/dashboard` (empty stub) renders shell, nav filtered by role.
- `tsc --noEmit` passes.

---

## Phase 5 — Feature verticals

Each sub-phase = one full vertical (server actions + queries + components + page). Approval gate between each.

### 5a — Projects + tasks + kanban

#### 5a.1 Feature folder
- **Path:** `src/features/projects/{queries.ts,actions.ts,types.ts,components/}`

#### 5a.2 Queries
- `listProjects(filter)`, `getProject(id)`, `listProjectTasks(projectId)`, `getTask(id)`, `listTaskComments(taskId)`.
- Server-only. Use server Supabase client.

#### 5a.3 Server actions
- `createProject`, `updateProject`, `deleteProject`, `addProjectMember`, `removeProjectMember`, `createTask`, `updateTask`, `moveTaskStatus`, `addTaskComment`.
- Zod validate input. Return `{ ok, error? }`.
- Edge cases: project not found, user not authorized, invalid status transition.

#### 5a.4 Page `/projects`
- **Path:** `src/app/(dashboard)/projects/page.tsx`
- Filter tabs (All/Active/Completed/On Hold), search input (debounced), 2-col card grid. Manager/director sees `+ New Project` (opens Sheet).
- Empty state if no projects.

#### 5a.5 Project detail `/projects/[projectId]`
- Meta header, progress bar, member avatars, 4-column kanban board.
- Drag-and-drop optional v2; click → cycle status OR open drawer with status select.
- Task card click → right-side `Sheet` drawer with detail, subtasks, comments thread.

#### 5a.6 Components
- `ProjectCard`, `ProjectFiltersBar`, `NewProjectSheet`, `KanbanBoard`, `KanbanColumn`, `TaskCard`, `TaskDrawer`, `TaskCommentList`, `TaskCommentForm`.

#### 5a.7 Validation rules
- Project name 1–100 chars; due_date ≥ today on create.
- Task title 1–200; assignee must be project member.
- Comment body 1–1000 chars.

### 5b — Daily updates

#### 5b.1 Feature folder
- **Path:** `src/features/daily-updates/{queries.ts,actions.ts,components/}`

#### 5b.2 Queries
- `getTodayUpdateForUser(userId)`, `listUpdatesForUser(userId, limit)`, `listAssignedTasks(userId)`.

#### 5b.3 Actions
- `submitDailyUpdate({ task_id, work_done, next_day_plan, hours_spent, has_blocker, links[], attachments[] })`.
- `updatePendingDailyUpdate(id, fields)` — allowed only if status `pending`.

#### 5b.4 Page `/daily-updates`
- Two-column split (form left, history right). On mobile, stack: form first, then history.
- Banner on `/dashboard` shown when `getTodayUpdateForUser` returns null.

#### 5b.5 Validation
- `work_done` ≥ 10 chars.
- `hours_spent` between 0 and 24.
- Each link must match `https?://`.
- Max 5 attachments, ≤ 5 MB each, mime `image/*` or `application/pdf`.
- One submission per intern per `for_date` (DB unique enforces; UI shows "Already submitted today").

#### 5b.6 Components
- `DailyUpdateForm`, `LinksFieldArray`, `AttachmentsUploader`, `UpdateHistoryList`, `UpdateHistoryItem` (expandable).

#### 5b.7 Upload route
- **Path:** `src/app/api/upload/route.ts`
- POST multipart → uploads to `update-attachments/<intern_id>/<tmpId>/<filename>` via service helper. Returns storage path.
- Validate file size + mime server-side. 401 if no session.

### 5c — Reviews

#### 5c.1 Feature folder
- **Path:** `src/features/reviews/{queries.ts,actions.ts,components/}`

#### 5c.2 Queries
- `listPendingReviewsForMentor(mentorId)`, `getUpdateForReview(updateId)`.

#### 5c.3 Actions
- `submitReview({ update_id, decision, points, remarks })`. Director or mentor of intern only.

#### 5c.4 Page `/reviews`
- Manager/director only (RoleGuard). Tabs All/Pending/Done. Table on desktop, stacked cards mobile. Row `[Review →]` navigates to detail page.

#### 5c.5 Page `/reviews/[updateId]`
- Full-page split: left submission read-only, right review form. Slider 0–10 for points. Remarks textarea (min 1 char). Radio for decision.
- Submit → toast + back to `/reviews`.

#### 5c.6 Validation
- Points 0–10 int.
- Remarks non-empty.
- Cannot review own update.
- Cannot re-review an already-reviewed update.

### 5d — Blockers

#### 5d.1 Feature folder
- **Path:** `src/features/blockers/{queries.ts,actions.ts,components/}`

#### 5d.2 Queries
- `listBlockers({ scope: 'mine'|'team'|'all', status? })`.

#### 5d.3 Actions
- `raiseBlocker({ title, type, description, task_id? })`.
- `updateBlockerStatus(id, status, resolved_by?)`.

#### 5d.4 Page `/blockers`
- Status tabs Open/In Progress/Resolved. Table view. `+ Raise Blocker` opens shadcn Dialog.
- Intern sees own; manager sees own + team's; director sees all.

#### 5d.5 Validation
- Title 1–120 chars; description ≥ 10 chars; type required.

### 5e — Performance (own + `[userId]`)

#### 5e.1 Feature folder
- **Path:** `src/features/performance/{queries.ts,scoring.ts,components/}`

#### 5e.2 Scoring module
- **Path:** `src/lib/scoring/compute-score.ts`
- Pure function: input arrays → output `{ weekly_points, avg_score, submission_rate, on_time_rate, grade }`.
- Grade scale: ≥85 A, 70–84 B, 55–69 C, <55 D.

#### 5e.3 Queries
- `getPerformanceSnapshot(userId)` — aggregates points by ISO week (last 8), submission counts, latest reviews.

#### 5e.4 Page `/performance`
- 4 KPI cards, Recharts BarChart (last 8 weeks), 30-day activity heatmap (GitHub-style green shades), remarks history list.

#### 5e.5 Page `/performance/[userId]`
- Same layout, back link, RoleGuard manager/director (mentor of user or any director).

### 5f — Analytics (director only)

#### 5f.1 Feature folder
- **Path:** `src/features/analytics/{queries.ts,components/}`

#### 5f.2 Queries
- `getOrgKpis()`, `getTeamComparison()`, `getProjectHealth()`, `getWorkload()`.

#### 5f.3 Page `/analytics`
- RoleGuard director. shadcn Tabs: Team Comparison / Project Health / Workload.
- Team Comparison: 4 KPI cards + Recharts GroupedBarChart + table.
- Project Health: table with status, % done, delta (due_date vs projection).
- Workload: horizontal BarChart per user, red threshold line at 5 active tasks.

### 5g — Settings + upload

#### 5g.1 Settings page
- **Path:** `src/app/(dashboard)/settings/page.tsx`, `src/features/settings/{actions.ts,components/}`
- Profile section: name, department, avatar upload. Email read-only.
- Account section: change password (Supabase `updateUser`), sign out.
- Validation: name 1–80, department 1–60.

#### 5g.2 Avatar upload
- Bucket `avatars` (public). Path `<user_id>/<filename>`. Update `profiles.avatar_url`.

### Phase 5 verification (per sub-phase)
- Walk the route as each role.
- Verify RLS via `execute_sql` impersonation.
- `tsc --noEmit`, `npm run build`.
- Pause for approval before next sub-phase.

---

## Phase 6 — Intern-specific layer

### 6.1 Intern profile card
- **Path:** `src/features/interns/components/InternProfileCard.tsx`
- Hero card on `/performance/[userId]` and exec view: photo, mentor, week N/M, grade, trend (↑↓), top 3 wins (highest-points reviews this period), top concern (lowest or `needs_revision` count).
- Query: `getInternProfileSnapshot(internId)`.

### 6.2 Scorecard module
- **Path:** `src/lib/scoring/intern-scorecard.ts`
- Weighted formula (default): submission_consistency 25%, avg_points 30%, completion_rate 15%, on_time 10%, blocker_resolution 10%, peer_avg 10%. Output 0–100 + grade.
- Pure, unit-testable.

### 6.3 Cohort grid (traffic light)
- **Path:** `src/features/cohorts/components/CohortGrid.tsx`
- Page `/cohorts` (director). Each intern = tile colored by 2-week trend: green ↑, amber flat, red ↓.
- Filter by cohort.

### 6.4 Weekly mentor check-in
- **Path:** `src/features/checkins/{actions.ts,components/}`
- Mentor view: `/checkins` lists assigned interns with "submit this week" status. Form: 4 sliders 1–5 + notes textarea. Unique per (intern, week_of).
- Intern view: read-only summary on own performance page.

### 6.5 Milestone tracker
- **Path:** `src/features/milestones/{actions.ts,queries.ts,components/}`
- Page `/cohorts/[id]/milestones` (director, mentor of cohort): visual checkpoint timeline.
- Per-intern timeline on profile page.
- Action: mentor marks milestone complete with notes.

### 6.6 Auto-flagging risk signals
- **Path:** `src/features/risk-flags/{queries.ts,components/}`
- Query `getInternsNeedingAttention()` — computes flags: missed_updates (2+ days), points_drop_20pct, unresolved_blockers_3plus, no_submission_3_days, no_milestone_progress_2_weeks.
- Banner on director dashboard: "Needs Attention (N)" → expandable list.

### 6.7 Comparative analytics
- **Path:** `src/features/performance/components/RadarChart.tsx`
- Skill radar (technical, communication, ownership, quality, speed) from weekly_checkins + reviews.
- Percentile-in-cohort indicator on profile.

### 6.8 Peer & self review
- **Path:** `src/features/peer-reviews/{actions.ts,queries.ts,components/}`
- Triggered at milestone: notification to intern + 1–2 random peers. Form: 2 ratings + comment.
- Anonymized to subject (only manager/director see reviewer).

### 6.9 Engagement heatmap
- **Path:** `src/features/performance/components/EngagementHeatmap.tsx`
- 30-day grid colored by `engagement_events` count per day. Tooltip shows breakdown by kind.

### 6.10 Hire/no-hire
- **Path:** `src/features/hire-recommendations/{actions.ts,queries.ts,components/}`
- At program end (last week), notification to mentor + director. Form: 4-option signal + justification ≥ 20 chars.
- Aggregated on intern profile (director-only view).

### 6.11 Exec quick-review `/exec`
- **Path:** `src/app/(dashboard)/exec/page.tsx`, `src/features/exec/components/`
- Director-only. Card stack of interns with keyboard nav (←/→). Each card: 5 KPIs + auto-tag (Promising/Average/At-Risk).
- Mark "reviewed" persists in `engagement_events` for audit.

### 6.12 Final report export
- **Path:** `src/features/reports/{server.ts,components/}`, `src/app/api/reports/[internId]/route.ts`
- Server route returns rendered HTML report (printable) with: profile, full metrics, all manager remarks, milestones, hire recs, sample work links.
- "Export PDF" client button uses `window.print()` (POC). No server-side PDF library to avoid extra deps.

### Phase 6 verification
- Walk new routes as each role.
- Confirm flags computation against seeded data.
- `tsc --noEmit`, `npm run build`.

---

## Phase 7 — Polish

### 7.1 Skeletons everywhere
- Every list/card with async data gets a skeleton variant. Use `loading.tsx` co-located.

### 7.2 Empty states everywhere
- Every list query uses `EmptyState` primitive with CTA.

### 7.3 Destructive confirmations
- Delete project, reject submission, remove member → `AlertDialog`.

### 7.4 Responsive
- Tables in reviews/blockers/workload switch to stacked cards below `md`.

### 7.5 Accessibility pass
- All form inputs have `<Label htmlFor>`.
- Focus rings visible.
- Color contrast ≥ 4.5:1 (verify accent on muted bg).
- Keyboard nav for kanban + exec card stack.

### 7.6 Notifications wiring
- Triggers (Phase 2) already insert. Topbar bell shows unread. `/notifications` page lists. Click → mark read + deep-link.

---

## Phase 8 — Verification

### 8.1 Type-check
- `npx tsc --noEmit` clean.

### 8.2 Build
- `npm run build` clean. No warnings about missing deps or unused exports beyond accepted.

### 8.3 RLS audit
- For each table, re-run impersonation queries. Document pass/fail in `RLS_AUDIT.md`.

### 8.4 Manual route walkthrough
For each role, visit every route, perform happy-path + 1 edge case:
- intern: dashboard, daily-updates submit, blockers raise, performance own, settings.
- manager: dashboard, projects create + task create, reviews submit, checkins, performance team, blockers team.
- director: analytics, cohorts grid, milestones manage, exec card stack, report export, hire recs.

### 8.5 Supabase advisors
- `get_advisors` type `security` and `performance` → resolve any critical/high.

### 8.6 Final output
- `CHECKLIST.md` summarizing what works, known gaps, next-step ideas.

---

## Stop conditions (recap)
- `npm run build` fail → stop.
- `tsc --noEmit` fail → stop, fix types properly. No `any` / `@ts-ignore` to silence.
- RLS verification mismatch → stop, fix policy.
- MCP call error → stop, do not retry blindly.
- Spec ambiguity → stop, ask.

## Scope guard (recap)
- 23 features only. No additions.
- All 23 must be reachable in the UI. None hidden behind feature flags.
- Tier A features must work end-to-end with real data.
- Tier B/C features must read/write real DB rows — no static mock JSON.
- No new deps without approval.
- No unrelated refactors.

## Checkpoint protocol (recap)
End of each phase output:
1. Files created/modified
2. Schema diff (if any)
3. Manual verification steps
4. Open questions

Then wait for explicit approval.
