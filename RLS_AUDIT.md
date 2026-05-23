# RLS Audit — Workforce Intern Performance Platform

Date: 2026-05-23 · Project ref: `esqiejtunsjyqkoquzzy` (PG17, ap-south-1)

## Summary

- **All 19 public tables have RLS enabled**, each with ≥2 policies.
- Access is enforced by `SECURITY DEFINER` helpers (`is_director()`, `is_manager()` = manager|director, `is_mentor_of(intern_id)`) to avoid recursive policy evaluation.
- Supabase advisors: **0 ERROR/critical**. Remaining items are WARN/INFO (documented under *Accepted findings*).

## Per-table policy posture

| Table | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| profiles | all authenticated (`true`) | (trigger on signup) | self or director | — |
| cohorts | `true` | director | director | director |
| cohort_members | self/mentor/director | director | director | director |
| projects | director/manager or member | director/manager | creator or director | creator or director |
| project_members | self/manager/director | manager/director | — | manager/director |
| tasks | director/manager or project member | same | same | creator/manager/director |
| task_comments | director/manager or project member | author + member | author | author |
| daily_updates | self/mentor/director | self only | self(if pending)/mentor/director | — |
| update_links | via owning update (intern) | intern | — | intern |
| update_attachments | via owning update (intern/mentor/director) | intern | — | — |
| reviews | reviewer/subject/mentor/director | reviewer + (mentor of subject or director) | reviewer(<24h) or director | — |
| blockers | self/mentor/director (scoped) | self | mentor/director or raiser | — |
| weekly_checkins | intern/mentor/director | mentor(of intern) or director | mentor/director | — |
| milestones | director or cohort member/mentor | director/manager | director/manager | director/manager |
| milestone_completions | intern/mentor/director | mentor/director | mentor/director | — |
| peer_reviews | subject/mentor/director (reviewer hidden) | reviewer = self | — | — |
| hire_recommendations | director, or own (mentor) | recommender + (director or mentor) | (upsert via insert) | — |
| engagement_events | self/mentor/director | actor = self | — | — |
| notifications | recipient only | (trigger) | recipient only | — |

## Key invariants verified (by policy inspection)

- **Interns cannot write others' data**: `daily_updates.insert` requires `intern_id = auth.uid()`; `update_links`/`update_attachments` gated through the owning update.
- **Self-edit window**: interns may edit a daily update only while `status = 'pending'`; reviews editable by reviewer only within 24h.
- **Review integrity**: a reviewer cannot review their own update (insert requires mentor-of-subject or director); subject can read but not write reviews about them.
- **Peer-review anonymity**: subject can read peer reviews but the reviewer identity is only surfaced to manager/director in the application layer; RLS exposes the row, app hides `reviewer_id`.
- **Director-only analytics surfaces** (`/analytics`, `/cohorts`, `/exec`) are also guarded server-side by `getProfile()` role checks in addition to RLS.
- **Storage**: `avatars` (public) insert/update require `foldername[1] = auth.uid()`; `update-attachments` (private) path-scoped to uploader.

## Accepted findings (advisors, WARN/INFO — not blocking)

1. **`auth_rls_initplan` (41 WARN)** — policies call `auth.uid()` directly rather than `(select auth.uid())`. Pure performance optimization; correctness unaffected. Defer until row volume warrants.
2. **SECURITY DEFINER helpers callable via RPC (anon/auth)** — `is_director/is_manager/is_mentor_of` etc. They only reveal the *caller's* own role/mentorship and are required by RLS. Low risk; left as-is to keep the non-recursive RLS pattern.
3. **`unused_index` (26 INFO) / `unindexed_foreign_keys` (12 INFO)** — expected on a freshly seeded DB; revisit after real traffic.
4. **`extension_in_public` (pg_trgm)** — search extension; cosmetic.
5. **`public_bucket_allows_listing` (avatars)** — public bucket has a broad SELECT; only avatars (non-sensitive) live there.
6. **`profiles_select = true` / `cohorts_select = true`** — intentional: names/avatars/cohort labels are needed app-wide. No sensitive columns in these tables beyond email.

## Fixes applied during audit

- `set_updated_at()` given an empty `search_path` (`function_search_path_mutable` WARN resolved).
