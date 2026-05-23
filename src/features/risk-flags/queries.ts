import "server-only";

import { subDays, differenceInCalendarDays } from "date-fns";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type RiskFlag = { key: string; label: string; detail: string };

export type InternRisk = {
  intern_id: string;
  name: string;
  avatar_url: string | null;
  flags: RiskFlag[];
};

type ReviewJoin = { points: number | null; created_at: string | null; daily_updates: { intern_id: string } | null };

export async function getInternsNeedingAttention(): Promise<InternRisk[]> {
  const supabase = await createServerSupabaseClient();
  const now = new Date();
  const d7 = subDays(now, 7).toISOString().slice(0, 10);
  const d14iso = subDays(now, 14).toISOString();
  const d21 = subDays(now, 21).toISOString().slice(0, 10);

  const { data: interns } = await supabase.from("profiles").select("id, full_name, avatar_url").eq("role", "intern");
  if (!interns || interns.length === 0) return [];
  const internIds = interns.map((i) => i.id);

  const [updatesRes, reviewsRes, blockersRes, membersRes, completionsRes] = await Promise.all([
    supabase.from("daily_updates").select("intern_id, for_date").in("intern_id", internIds).gte("for_date", d21),
    supabase
      .from("reviews")
      .select("points, created_at, daily_updates!inner(intern_id)")
      .in("daily_updates.intern_id", internIds)
      .gte("created_at", d14iso),
    supabase.from("blockers").select("raised_by").in("raised_by", internIds).is("resolved_at", null),
    supabase.from("cohort_members").select("intern_id, cohort_id").in("intern_id", internIds),
    supabase
      .from("milestone_completions")
      .select("intern_id, completed_at")
      .in("intern_id", internIds),
  ]);

  const updates = updatesRes.data ?? [];
  const reviews = (reviewsRes.data ?? []) as unknown as ReviewJoin[];
  const blockers = blockersRes.data ?? [];
  const members = membersRes.data ?? [];
  const completions = completionsRes.data ?? [];

  // cohort milestone counts (only for cohorts our interns belong to)
  const cohortIds = [...new Set(members.map((m) => m.cohort_id).filter((c): c is string => !!c))];
  const milestoneCountByCohort = new Map<string, number>();
  if (cohortIds.length) {
    const { data: ms } = await supabase.from("milestones").select("cohort_id").in("cohort_id", cohortIds);
    for (const m of ms ?? []) {
      if (!m.cohort_id) continue;
      milestoneCountByCohort.set(m.cohort_id, (milestoneCountByCohort.get(m.cohort_id) ?? 0) + 1);
    }
  }
  const cohortByIntern = new Map<string, string | null>();
  for (const m of members) if (m.intern_id) cohortByIntern.set(m.intern_id, m.cohort_id);

  // per-intern aggregates
  const lastSubmission = new Map<string, string>(); // intern -> max for_date
  const submittedLast7 = new Map<string, Set<string>>();
  for (const u of updates) {
    if (!u.for_date || !u.intern_id) continue;
    const internId = u.intern_id;
    const prev = lastSubmission.get(internId);
    if (!prev || u.for_date > prev) lastSubmission.set(internId, u.for_date);
    if (u.for_date >= d7) {
      const set = submittedLast7.get(internId) ?? new Set();
      set.add(u.for_date);
      submittedLast7.set(internId, set);
    }
  }

  const d7date = subDays(now, 7);
  const reviewRecent = new Map<string, number[]>();
  const reviewPrior = new Map<string, number[]>();
  for (const r of reviews) {
    const id = r.daily_updates?.intern_id;
    if (!id || !r.created_at) continue;
    const target = new Date(r.created_at) >= d7date ? reviewRecent : reviewPrior;
    const arr = target.get(id) ?? [];
    arr.push(r.points ?? 0);
    target.set(id, arr);
  }

  const blockerCount = new Map<string, number>();
  for (const b of blockers) if (b.raised_by) blockerCount.set(b.raised_by, (blockerCount.get(b.raised_by) ?? 0) + 1);

  const recentCompletion = new Map<string, boolean>();
  const completionTotal = new Map<string, number>();
  for (const c of completions) {
    if (!c.intern_id) continue;
    completionTotal.set(c.intern_id, (completionTotal.get(c.intern_id) ?? 0) + 1);
    if (c.completed_at && new Date(c.completed_at).toISOString() >= d14iso) recentCompletion.set(c.intern_id, true);
  }

  const avg = (a?: number[]) => (a && a.length ? a.reduce((s, n) => s + n, 0) / a.length : 0);

  const out: InternRisk[] = [];
  for (const intern of interns) {
    const flags: RiskFlag[] = [];

    // no submission in 3 days
    const last = lastSubmission.get(intern.id);
    const daysSince = last ? differenceInCalendarDays(now, new Date(last)) : Infinity;
    if (daysSince >= 3) {
      flags.push({
        key: "no_submission_3d",
        label: "No recent submission",
        detail: Number.isFinite(daysSince) ? `${daysSince} days since last update` : "No updates yet",
      });
    }

    // missed updates: 2+ missing weekdays in last 7 days
    const submittedDays = submittedLast7.get(intern.id)?.size ?? 0;
    const missed = 5 - submittedDays;
    if (missed >= 2 && daysSince < 3) {
      flags.push({ key: "missed_updates", label: "Missed updates", detail: `${missed} missed this week` });
    }

    // points drop 20%
    const recentAvg = avg(reviewRecent.get(intern.id));
    const priorAvg = avg(reviewPrior.get(intern.id));
    if (priorAvg > 0 && recentAvg < priorAvg * 0.8) {
      const drop = Math.round((1 - recentAvg / priorAvg) * 100);
      flags.push({ key: "points_drop", label: "Points dropping", detail: `${drop}% lower this week` });
    }

    // 3+ unresolved blockers
    const bc = blockerCount.get(intern.id) ?? 0;
    if (bc >= 3) {
      flags.push({ key: "unresolved_blockers", label: "Blocked", detail: `${bc} open blockers` });
    }

    // no milestone progress in 2 weeks (cohort has milestones & not all complete)
    const cohortId = cohortByIntern.get(intern.id);
    const totalMs = cohortId ? milestoneCountByCohort.get(cohortId) ?? 0 : 0;
    const doneMs = completionTotal.get(intern.id) ?? 0;
    if (totalMs > 0 && doneMs < totalMs && !recentCompletion.get(intern.id)) {
      flags.push({
        key: "no_milestone_progress",
        label: "Stalled milestones",
        detail: `${doneMs}/${totalMs} done, none in 2 weeks`,
      });
    }

    if (flags.length) out.push({ intern_id: intern.id, name: intern.full_name, avatar_url: intern.avatar_url, flags });
  }

  // most-flagged first
  return out.sort((a, b) => b.flags.length - a.flags.length);
}
