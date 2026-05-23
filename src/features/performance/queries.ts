import "server-only";
import { startOfWeek, format, eachWeekOfInterval, subWeeks, subDays, eachDayOfInterval } from "date-fns";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { computeScore, type ScoreResult } from "@/lib/scoring/compute-score";

export type PerformanceSnapshot = {
  kpis: ScoreResult;
  weekly: { week: string; points: number }[];
  heatmap: { date: string; count: number }[];
  remarks: {
    id: string;
    created_at: string | null;
    points: number;
    decision: string;
    remarks: string;
  }[];
};

export async function getPerformanceSnapshot(userId: string): Promise<PerformanceSnapshot> {
  const supabase = await createServerSupabaseClient();
  const now = new Date();
  const eightWeeksAgo = subWeeks(now, 8);
  const thirtyDaysAgo = subDays(now, 29);

  const [{ data: updates }, { data: reviews }, { data: events }] = await Promise.all([
    supabase
      .from("daily_updates")
      .select("id, for_date, submitted_at")
      .eq("intern_id", userId)
      .gte("for_date", eightWeeksAgo.toISOString().slice(0, 10)),
    supabase
      .from("reviews")
      .select("id, points, decision, remarks, created_at, daily_updates!inner(intern_id)")
      .eq("daily_updates.intern_id", userId)
      .gte("created_at", eightWeeksAgo.toISOString()),
    supabase
      .from("engagement_events")
      .select("occurred_at")
      .eq("actor_id", userId)
      .gte("occurred_at", thirtyDaysAgo.toISOString()),
  ]);

  const updateRows = (updates ?? []).map((u) => ({
    for_date: u.for_date ?? "",
    submitted_at: u.submitted_at,
  }));
  const reviewRows = (reviews ?? []).map((r) => ({ points: r.points }));

  const kpis = computeScore({
    updates: updateRows.filter((u) => u.for_date),
    reviews: reviewRows,
    expectedSubmissions: 40, // ~8 weeks × 5 working days
  });

  // Weekly points (last 8 weeks)
  const weekStarts = eachWeekOfInterval(
    { start: eightWeeksAgo, end: now },
    { weekStartsOn: 1 }
  );
  const weeklyMap = new Map<string, number>();
  weekStarts.forEach((w) => weeklyMap.set(format(w, "yyyy-MM-dd"), 0));
  (reviews ?? []).forEach((r) => {
    if (!r.created_at) return;
    const wk = format(startOfWeek(new Date(r.created_at), { weekStartsOn: 1 }), "yyyy-MM-dd");
    if (weeklyMap.has(wk)) weeklyMap.set(wk, (weeklyMap.get(wk) ?? 0) + r.points);
  });
  const weekly = [...weeklyMap.entries()]
    .slice(-8)
    .map(([w, points]) => ({ week: format(new Date(w), "MMM d"), points }));

  // 30-day heatmap
  const days = eachDayOfInterval({ start: thirtyDaysAgo, end: now });
  const dayMap = new Map<string, number>();
  days.forEach((d) => dayMap.set(format(d, "yyyy-MM-dd"), 0));
  (events ?? []).forEach((e) => {
    if (!e.occurred_at) return;
    const d = format(new Date(e.occurred_at), "yyyy-MM-dd");
    if (dayMap.has(d)) dayMap.set(d, (dayMap.get(d) ?? 0) + 1);
  });
  const heatmap = [...dayMap.entries()].map(([date, count]) => ({ date, count }));

  const remarks = (reviews ?? [])
    .filter((r) => r.created_at)
    .sort((a, b) => (b.created_at! > a.created_at! ? 1 : -1))
    .slice(0, 10)
    .map((r) => ({
      id: r.id,
      created_at: r.created_at,
      points: r.points,
      decision: r.decision as string,
      remarks: r.remarks,
    }));

  return { kpis, weekly, heatmap, remarks };
}
