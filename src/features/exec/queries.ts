import "server-only";

import { subDays, differenceInCalendarDays } from "date-fns";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type ExecTag = "Promising" | "Average" | "At-Risk";

export type ExecCard = {
  intern_id: string;
  name: string;
  avatar_url: string | null;
  department: string | null;
  avg_score: number; // 0–100
  submission_rate: number; // 0–100
  on_time_rate: number; // 0–100
  active_tasks: number;
  open_blockers: number;
  tag: ExecTag;
  reviewed: boolean; // director already marked reviewed
};

type ReviewJoin = { points: number | null; daily_updates: { intern_id: string } | null };

const PERIOD_DAYS = 56;
const EXPECTED = Math.round((PERIOD_DAYS / 7) * 5);

export async function getExecCards(): Promise<ExecCard[]> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const since = subDays(new Date(), PERIOD_DAYS).toISOString().slice(0, 10);

  const { data: interns } = await supabase.from("profiles").select("id, full_name, avatar_url, department").eq("role", "intern");
  if (!interns || interns.length === 0) return [];
  const internIds = interns.map((i) => i.id);

  const [reviewsRes, updatesRes, blockersRes, tasksRes, reviewedRes] = await Promise.all([
    supabase.from("reviews").select("points, daily_updates!inner(intern_id)").in("daily_updates.intern_id", internIds).gte("daily_updates.for_date", since),
    supabase.from("daily_updates").select("intern_id, for_date, submitted_at").in("intern_id", internIds).gte("for_date", since),
    supabase.from("blockers").select("raised_by").in("raised_by", internIds).is("resolved_at", null),
    supabase.from("tasks").select("assignee_id").in("status", ["todo", "in_progress", "in_review"]).in("assignee_id", internIds),
    user
      ? supabase.from("engagement_events").select("target_id").eq("actor_id", user.id).eq("kind", "exec_review")
      : Promise.resolve({ data: [] as { target_id: string | null }[] }),
  ]);

  const reviews = (reviewsRes.data ?? []) as unknown as ReviewJoin[];
  const updates = updatesRes.data ?? [];
  const blockers = blockersRes.data ?? [];
  const tasks = tasksRes.data ?? [];
  const reviewed = new Set((reviewedRes.data ?? []).map((r) => r.target_id).filter((id): id is string => !!id));

  const points = new Map<string, number[]>();
  for (const r of reviews) {
    const id = r.daily_updates?.intern_id;
    if (!id) continue;
    const a = points.get(id) ?? [];
    a.push(r.points ?? 0);
    points.set(id, a);
  }

  const subCount = new Map<string, number>();
  const onTime = new Map<string, number>();
  const lastSub = new Map<string, string>();
  for (const u of updates) {
    if (!u.intern_id) continue;
    subCount.set(u.intern_id, (subCount.get(u.intern_id) ?? 0) + 1);
    if (u.submitted_at && u.for_date && u.submitted_at.slice(0, 10) <= u.for_date) {
      onTime.set(u.intern_id, (onTime.get(u.intern_id) ?? 0) + 1);
    }
    if (u.for_date) {
      const prev = lastSub.get(u.intern_id);
      if (!prev || u.for_date > prev) lastSub.set(u.intern_id, u.for_date);
    }
  }

  const blockerCount = new Map<string, number>();
  for (const b of blockers) if (b.raised_by) blockerCount.set(b.raised_by, (blockerCount.get(b.raised_by) ?? 0) + 1);
  const taskCount = new Map<string, number>();
  for (const t of tasks) if (t.assignee_id) taskCount.set(t.assignee_id, (taskCount.get(t.assignee_id) ?? 0) + 1);

  const avg = (a?: number[]) => (a && a.length ? a.reduce((s, n) => s + n, 0) / a.length : 0);

  return interns.map((i) => {
    const pts = points.get(i.id) ?? [];
    const avg_score = Math.round(avg(pts) * 10);
    const subs = subCount.get(i.id) ?? 0;
    const submission_rate = Math.min(100, Math.round((subs / EXPECTED) * 100));
    const on_time_rate = subs ? Math.round(((onTime.get(i.id) ?? 0) / subs) * 100) : 0;
    const active_tasks = taskCount.get(i.id) ?? 0;
    const open_blockers = blockerCount.get(i.id) ?? 0;

    const overall = Math.round(0.5 * avg_score + 0.3 * submission_rate + 0.2 * on_time_rate);
    const last = lastSub.get(i.id);
    const stale = !last || differenceInCalendarDays(new Date(), new Date(last)) >= 3;

    let tag: ExecTag = "Average";
    if (overall < 50 || open_blockers >= 3 || stale) tag = "At-Risk";
    else if (overall >= 75) tag = "Promising";

    return {
      intern_id: i.id,
      name: i.full_name,
      avatar_url: i.avatar_url,
      department: i.department,
      avg_score,
      submission_rate,
      on_time_rate,
      active_tasks,
      open_blockers,
      tag,
      reviewed: reviewed.has(i.id),
    };
  });
}
