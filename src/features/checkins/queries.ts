import "server-only";

import { startOfWeek, format } from "date-fns";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";

export function currentWeekOf(): string {
  return format(startOfWeek(new Date(), { weekStartsOn: 1 }), "yyyy-MM-dd");
}

export type AssignedIntern = {
  intern_id: string;
  name: string;
  avatar_url: string | null;
  done_this_week: boolean;
};

export type CheckinRow = {
  id: string;
  week_of: string;
  technical_rating: number | null;
  communication_rating: number | null;
  ownership_rating: number | null;
  learning_velocity_rating: number | null;
  notes: string | null;
  mentor_name: string | null;
};

export async function getAssignedInterns(): Promise<AssignedIntern[]> {
  const supabase = await createServerSupabaseClient();
  const user = await getSession();
  if (!user) return [];

  const weekOf = currentWeekOf();

  const [membersRes, checkinsRes] = await Promise.all([
    supabase
      .from("cohort_members")
      .select("intern_id, profiles!cohort_members_intern_id_fkey(full_name, avatar_url)")
      .eq("mentor_id", user.id),
    supabase.from("weekly_checkins").select("intern_id").eq("mentor_id", user.id).eq("week_of", weekOf),
  ]);

  type MemberJoin = {
    intern_id: string | null;
    profiles: { full_name: string; avatar_url: string | null } | null;
  };
  const members = (membersRes.data ?? []) as unknown as MemberJoin[];
  const done = new Set((checkinsRes.data ?? []).map((c) => c.intern_id));

  return members
    .filter((m) => m.intern_id)
    .map((m) => ({
      intern_id: m.intern_id!,
      name: m.profiles?.full_name ?? "Unknown",
      avatar_url: m.profiles?.avatar_url ?? null,
      done_this_week: done.has(m.intern_id),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getCheckinsForIntern(internId: string): Promise<CheckinRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("weekly_checkins")
    .select(
      "id, week_of, technical_rating, communication_rating, ownership_rating, learning_velocity_rating, notes, profiles!weekly_checkins_mentor_id_fkey(full_name)",
    )
    .eq("intern_id", internId)
    .order("week_of", { ascending: false });

  type Row = {
    id: string;
    week_of: string;
    technical_rating: number | null;
    communication_rating: number | null;
    ownership_rating: number | null;
    learning_velocity_rating: number | null;
    notes: string | null;
    profiles: { full_name: string } | null;
  };
  return ((data ?? []) as unknown as Row[]).map((r) => ({
    id: r.id,
    week_of: r.week_of,
    technical_rating: r.technical_rating,
    communication_rating: r.communication_rating,
    ownership_rating: r.ownership_rating,
    learning_velocity_rating: r.learning_velocity_rating,
    notes: r.notes,
    mentor_name: r.profiles?.full_name ?? null,
  }));
}
