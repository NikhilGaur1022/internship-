import "server-only";

import { subDays } from "date-fns";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type Trend = "up" | "down" | "flat";

export type CohortOption = { id: string; name: string };

export type CohortTile = {
  intern_id: string;
  name: string;
  avatar_url: string | null;
  cohort_id: string | null;
  recent_avg: number; // avg review points last 2 weeks (0–10)
  trend: Trend;
};

type ReviewJoin = {
  points: number | null;
  created_at: string | null;
  daily_updates: { intern_id: string } | null;
};

export async function getCohorts(): Promise<CohortOption[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.from("cohorts").select("id, name").order("start_date", { ascending: false });
  return data ?? [];
}

export async function getCohortGrid(cohortId?: string): Promise<CohortTile[]> {
  const supabase = await createServerSupabaseClient();
  const twoWeeksAgo = subDays(new Date(), 14);
  const fourWeeksAgo = subDays(new Date(), 28);

  let membersQuery = supabase
    .from("cohort_members")
    .select("intern_id, cohort_id, profiles!cohort_members_intern_id_fkey(full_name, avatar_url)");
  if (cohortId) membersQuery = membersQuery.eq("cohort_id", cohortId);
  const { data: members } = await membersQuery;

  type MemberJoin = {
    intern_id: string | null;
    cohort_id: string | null;
    profiles: { full_name: string; avatar_url: string | null } | null;
  };
  const rows = (members ?? []) as unknown as MemberJoin[];
  const internIds = rows.map((r) => r.intern_id).filter((id): id is string => !!id);
  if (internIds.length === 0) return [];

  const { data: reviewData } = await supabase
    .from("reviews")
    .select("points, created_at, daily_updates!inner(intern_id)")
    .in("daily_updates.intern_id", internIds)
    .gte("created_at", fourWeeksAgo.toISOString());

  const reviews = (reviewData ?? []) as unknown as ReviewJoin[];

  const buckets = new Map<string, { recent: number[]; prior: number[] }>();
  for (const id of internIds) buckets.set(id, { recent: [], prior: [] });
  for (const r of reviews) {
    const id = r.daily_updates?.intern_id;
    if (!id || !r.created_at) continue;
    const b = buckets.get(id);
    if (!b) continue;
    const when = new Date(r.created_at);
    if (when >= twoWeeksAgo) b.recent.push(r.points ?? 0);
    else b.prior.push(r.points ?? 0);
  }

  const avg = (a: number[]) => (a.length ? a.reduce((s, n) => s + n, 0) / a.length : 0);

  return rows
    .filter((r) => r.intern_id)
    .map((r) => {
      const b = buckets.get(r.intern_id!)!;
      const recentAvg = avg(b.recent);
      const priorAvg = avg(b.prior);
      let trend: Trend = "flat";
      if (recentAvg > priorAvg + 0.5) trend = "up";
      else if (recentAvg < priorAvg - 0.5) trend = "down";
      return {
        intern_id: r.intern_id!,
        name: r.profiles?.full_name ?? "Unknown",
        avatar_url: r.profiles?.avatar_url ?? null,
        cohort_id: r.cohort_id,
        recent_avg: Math.round(recentAvg * 10) / 10,
        trend,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}
