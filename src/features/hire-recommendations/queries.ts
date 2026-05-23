import "server-only";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { HireSignal } from "./signals";

export type HireRecommendationRow = {
  id: string;
  signal: HireSignal;
  justification: string;
  recommender_name: string | null;
  created_at: string | null;
};

export async function listHireRecommendations(internId: string): Promise<HireRecommendationRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("hire_recommendations")
    .select("id, signal, justification, created_at, profiles!hire_recommendations_recommender_id_fkey(full_name)")
    .eq("intern_id", internId)
    .order("created_at", { ascending: false });

  type Row = {
    id: string;
    signal: HireSignal;
    justification: string;
    created_at: string | null;
    profiles: { full_name: string } | null;
  };
  return ((data ?? []) as unknown as Row[]).map((r) => ({
    id: r.id,
    signal: r.signal,
    justification: r.justification,
    recommender_name: r.profiles?.full_name ?? null,
    created_at: r.created_at,
  }));
}
