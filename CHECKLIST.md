# Delivery Checklist — Workforce Intern Performance Platform

Stack: Next.js 16 (App Router, Turbopack) · React 19 · Tailwind v4 · shadcn/ui (base-ui) · Supabase (PG17) · Recharts · Zod · react-hook-form.

## Verification gates (Phase 8)

- [x] `npx tsc --noEmit` — clean
- [x] `npm run build` — clean (all routes compile)
- [x] RLS enabled on all 19 tables, ≥2 policies each — see `RLS_AUDIT.md`
- [x] Supabase advisors: 0 ERROR/critical (security + performance); WARN/INFO documented
- [x] `set_updated_at` search_path hardened

## Routes (by role)

| Route | Intern | Manager | Director |
|---|---|---|---|
| `/login`, `/register` | ✓ | ✓ | ✓ |
| `/dashboard` | ✓ (update reminder) | ✓ | ✓ (Needs-Attention banner) |
| `/projects`, `/projects/[id]` | member view | manage + delete | manage + delete |
| `/daily-updates` | ✓ | — | — |
| `/reviews`, `/reviews/[updateId]` | — | ✓ | ✓ |
| `/blockers` | own | team | team |
| `/performance` | own | own | own |
| `/performance/[userId]` | — | ✓ + report | ✓ + report |
| `/checkins` | — | ✓ | ✓ |
| `/cohorts`, `/cohorts/[id]/milestones` | — | milestones | ✓ |
| `/analytics` | — | — | ✓ |
| `/exec` | — | — | ✓ |
| `/settings`, `/notifications` | ✓ | ✓ | ✓ |
| `/api/upload`, `/api/reports/[internId]` | upload | upload+report | upload+report |

## 23 features — status

**Phase 5 (core):** Projects+Kanban · Daily updates (links/attachments) · Reviews · Blockers · Performance (score/chart/grade) · Analytics (3 tabs) · Settings+avatar — **all working, real data.**

**Phase 6 (intern layer):** 6.1 profile card · 6.2 scorecard (pure, weighted) · 6.3 cohort traffic-light grid · 6.4 weekly check-ins · 6.5 milestone tracker · 6.6 risk auto-flagging · 6.7 skill radar + percentile · 6.8 peer/self review (anonymized) · 6.9 engagement heatmap (per-kind tooltip) · 6.10 hire/no-hire (upsert) · 6.11 exec card stack (←/→, audit) · 6.12 report export (printable HTML + `window.print`) — **all reachable, read/write real rows.**

**Phase 7 (polish):** skeletons (`loading.tsx`) · empty states everywhere · destructive confirm (delete project, AlertDialog) · responsive tables · a11y (labels, focus rings, keyboard nav) · notifications wiring (bell + page + mark-read + deep-link).

## Known gaps / next-step ideas

- **Notification production**: consumer UI is complete; server-side inserts depend on DB triggers/edge functions per event (review submitted, peer-review requested, check-in due, program-end hire prompt). Wire these triggers to populate `notifications`.
- **Peer/self review trigger**: 6.8 currently lets users initiate feedback; the "auto-trigger at milestone with 1–2 random peers" notification flow is not automated.
- **Performance**: apply `auth_rls_initplan` fix (wrap `auth.uid()` in subselect) and add FK indexes once data volume grows.
- **Report export**: POC uses `window.print()`; a server-side PDF renderer would give consistent output.
- **Tests**: `intern-scorecard.ts` and `compute-score.ts` are pure and unit-testable — add a test runner.
- **Seed data**: load representative interns/cohorts/updates to exercise charts, flags, and run live RLS impersonation checks.
