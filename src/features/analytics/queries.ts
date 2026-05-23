import "server-only";

import { subDays } from "date-fns";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type OrgKpis = {
  intern_count: number;
  avg_score: number; // 0-100
  submission_rate: number; // 0-100, last 7 days
  active_blockers: number;
};

export type TeamComparisonRow = {
  id: string;
  name: string;
  points: number; // sum of review points
  avg_score: number; // 0-100
  submissions: number; // last 30 days
};

export type ProjectHealthRow = {
  id: string;
  name: string;
  status: string;
  total_tasks: number;
  done_tasks: number;
  pct_done: number; // 0-100
  due_date: string | null;
  delta_days: number | null; // days until due (negative = overdue); null if no due_date or completed
};

export type WorkloadRow = {
  id: string;
  name: string;
  active_tasks: number; // status != done
};

const ACTIVE_TASK_STATUSES = ["todo", "in_progress", "in_review"] as const;

async function getInterns(supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>) {
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("role", "intern");
  return data ?? [];
}

export async function getOrgKpis(): Promise<OrgKpis> {
  const supabase = await createServerSupabaseClient();
  const sevenDaysAgo = subDays(new Date(), 7).toISOString().slice(0, 10);

  const [interns, reviewsRes, updatesRes, blockersRes] = await Promise.all([
    getInterns(supabase),
    supabase.from("reviews").select("points"),
    supabase.from("daily_updates").select("id", { count: "exact", head: true }).gte("for_date", sevenDaysAgo),
    supabase.from("blockers").select("id", { count: "exact", head: true }).is("resolved_at", null),
  ]);

  const reviews = reviewsRes.data ?? [];
  const avg_score =
    reviews.length === 0
      ? 0
      : Math.round((reviews.reduce((s, r) => s + (r.points ?? 0), 0) / reviews.length) * 10);

  const internCount = interns.length;
  const expected = internCount * 5; // 5 working days
  const submitted = updatesRes.count ?? 0;
  const submission_rate = expected === 0 ? 0 : Math.min(100, Math.round((submitted / expected) * 100));

  return {
    intern_count: internCount,
    avg_score,
    submission_rate,
    active_blockers: blockersRes.count ?? 0,
  };
}

export async function getTeamComparison(): Promise<TeamComparisonRow[]> {
  const supabase = await createServerSupabaseClient();
  const thirtyDaysAgo = subDays(new Date(), 30).toISOString().slice(0, 10);

  const interns = await getInterns(supabase);
  if (interns.length === 0) return [];

  const internIds = interns.map((i) => i.id);

  const [reviewsRes, updatesRes] = await Promise.all([
    // reviews joined to updates to get the intern_id
    supabase
      .from("reviews")
      .select("points, daily_updates!inner(intern_id)")
      .in("daily_updates.intern_id", internIds),
    supabase
      .from("daily_updates")
      .select("intern_id")
      .gte("for_date", thirtyDaysAgo)
      .in("intern_id", internIds),
  ]);

  type ReviewJoin = { points: number | null; daily_updates: { intern_id: string } | null };
  const reviews = (reviewsRes.data ?? []) as unknown as ReviewJoin[];
  const updates = updatesRes.data ?? [];

  const agg = new Map<string, { sum: number; count: number; submissions: number }>();
  for (const id of internIds) agg.set(id, { sum: 0, count: 0, submissions: 0 });

  for (const r of reviews) {
    const internId = r.daily_updates?.intern_id;
    if (!internId) continue;
    const a = agg.get(internId);
    if (!a) continue;
    a.sum += r.points ?? 0;
    a.count += 1;
  }
  for (const u of updates) {
    if (!u.intern_id) continue;
    const a = agg.get(u.intern_id);
    if (a) a.submissions += 1;
  }

  return interns
    .map((i) => {
      const a = agg.get(i.id)!;
      return {
        id: i.id,
        name: i.full_name,
        points: a.sum,
        avg_score: a.count === 0 ? 0 : Math.round((a.sum / a.count) * 10),
        submissions: a.submissions,
      };
    })
    .sort((a, b) => b.points - a.points);
}

export async function getProjectHealth(): Promise<ProjectHealthRow[]> {
  const supabase = await createServerSupabaseClient();

  const [projectsRes, tasksRes] = await Promise.all([
    supabase.from("projects").select("id, name, status, due_date"),
    supabase.from("tasks").select("project_id, status"),
  ]);

  const projects = projectsRes.data ?? [];
  const tasks = tasksRes.data ?? [];

  const counts = new Map<string, { total: number; done: number }>();
  for (const t of tasks) {
    if (!t.project_id) continue;
    const c = counts.get(t.project_id) ?? { total: 0, done: 0 };
    c.total += 1;
    if (t.status === "done") c.done += 1;
    counts.set(t.project_id, c);
  }

  const today = new Date();
  return projects.map((p) => {
    const c = counts.get(p.id) ?? { total: 0, done: 0 };
    const pct_done = c.total === 0 ? 0 : Math.round((c.done / c.total) * 100);
    let delta_days: number | null = null;
    const status = p.status ?? "active";
    if (p.due_date && status !== "completed") {
      const due = new Date(p.due_date);
      delta_days = Math.round((due.getTime() - today.getTime()) / 86_400_000);
    }
    return {
      id: p.id,
      name: p.name,
      total_tasks: c.total,
      done_tasks: c.done,
      pct_done,
      due_date: p.due_date,
      delta_days,
      status,
    };
  });
}

export async function getWorkload(): Promise<WorkloadRow[]> {
  const supabase = await createServerSupabaseClient();

  const interns = await getInterns(supabase);
  if (interns.length === 0) return [];
  const internIds = interns.map((i) => i.id);

  const { data } = await supabase
    .from("tasks")
    .select("assignee_id")
    .in("status", ACTIVE_TASK_STATUSES)
    .in("assignee_id", internIds);

  const counts = new Map<string, number>();
  for (const t of data ?? []) {
    if (!t.assignee_id) continue;
    counts.set(t.assignee_id, (counts.get(t.assignee_id) ?? 0) + 1);
  }

  return interns
    .map((i) => ({ id: i.id, name: i.full_name, active_tasks: counts.get(i.id) ?? 0 }))
    .sort((a, b) => b.active_tasks - a.active_tasks);
}
