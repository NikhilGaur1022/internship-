import "server-only";

import { subDays, eachDayOfInterval, format } from "date-fns";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type EngagementDay = {
  date: string; // yyyy-MM-dd
  total: number;
  by_kind: Record<string, number>;
};

const WINDOW_DAYS = 30;

export async function getEngagementHeatmap(userId: string): Promise<EngagementDay[]> {
  const supabase = await createServerSupabaseClient();
  const start = subDays(new Date(), WINDOW_DAYS - 1);
  const startIso = new Date(start.toISOString().slice(0, 10)).toISOString();

  const { data } = await supabase
    .from("engagement_events")
    .select("kind, occurred_at")
    .eq("actor_id", userId)
    .gte("occurred_at", startIso);

  const buckets = new Map<string, EngagementDay>();
  for (const day of eachDayOfInterval({ start, end: new Date() })) {
    const key = format(day, "yyyy-MM-dd");
    buckets.set(key, { date: key, total: 0, by_kind: {} });
  }

  for (const e of data ?? []) {
    if (!e.occurred_at) continue;
    const key = e.occurred_at.slice(0, 10);
    const bucket = buckets.get(key);
    if (!bucket) continue;
    bucket.total += 1;
    bucket.by_kind[e.kind] = (bucket.by_kind[e.kind] ?? 0) + 1;
  }

  return [...buckets.values()];
}
