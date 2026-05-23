import "server-only";

import { createServerSupabaseClient } from "@/lib/supabase/server";

export type Milestone = {
  id: string;
  name: string;
  description: string | null;
  due_week: number;
  order_index: number;
};

export type Completion = { completed_at: string | null; notes: string | null };

export type MilestoneBoardIntern = {
  intern_id: string;
  name: string;
  completions: Record<string, Completion>; // milestone_id -> completion
};

export type MilestoneBoard = {
  cohort: { id: string; name: string } | null;
  milestones: Milestone[];
  interns: MilestoneBoardIntern[];
};

export async function getMilestoneBoard(cohortId: string): Promise<MilestoneBoard> {
  const supabase = await createServerSupabaseClient();

  const [cohortRes, milestonesRes, membersRes] = await Promise.all([
    supabase.from("cohorts").select("id, name").eq("id", cohortId).maybeSingle(),
    supabase
      .from("milestones")
      .select("id, name, description, due_week, order_index")
      .eq("cohort_id", cohortId)
      .order("order_index", { ascending: true }),
    supabase
      .from("cohort_members")
      .select("intern_id, profiles!cohort_members_intern_id_fkey(full_name)")
      .eq("cohort_id", cohortId),
  ]);

  const milestones = (milestonesRes.data ?? []) as Milestone[];
  const milestoneIds = milestones.map((m) => m.id);

  type MemberJoin = { intern_id: string | null; profiles: { full_name: string } | null };
  const members = (membersRes.data ?? []) as unknown as MemberJoin[];
  const internIds = members.map((m) => m.intern_id).filter((id): id is string => !!id);

  let completions: { milestone_id: string | null; intern_id: string | null; completed_at: string | null; notes: string | null }[] = [];
  if (milestoneIds.length && internIds.length) {
    const { data } = await supabase
      .from("milestone_completions")
      .select("milestone_id, intern_id, completed_at, notes")
      .in("milestone_id", milestoneIds);
    completions = data ?? [];
  }

  const byIntern = new Map<string, Record<string, Completion>>();
  for (const id of internIds) byIntern.set(id, {});
  for (const c of completions) {
    if (!c.intern_id || !c.milestone_id) continue;
    const rec = byIntern.get(c.intern_id);
    if (rec) rec[c.milestone_id] = { completed_at: c.completed_at, notes: c.notes };
  }

  return {
    cohort: cohortRes.data ?? null,
    milestones,
    interns: members
      .filter((m) => m.intern_id)
      .map((m) => ({
        intern_id: m.intern_id!,
        name: m.profiles?.full_name ?? "Unknown",
        completions: byIntern.get(m.intern_id!) ?? {},
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}

export type InternMilestone = Milestone & { completed_at: string | null; notes: string | null };

export async function getInternMilestoneTimeline(internId: string): Promise<InternMilestone[]> {
  const supabase = await createServerSupabaseClient();

  const { data: membership } = await supabase
    .from("cohort_members")
    .select("cohort_id")
    .eq("intern_id", internId)
    .maybeSingle();
  if (!membership?.cohort_id) return [];

  const [milestonesRes, completionsRes] = await Promise.all([
    supabase
      .from("milestones")
      .select("id, name, description, due_week, order_index")
      .eq("cohort_id", membership.cohort_id)
      .order("order_index", { ascending: true }),
    supabase.from("milestone_completions").select("milestone_id, completed_at, notes").eq("intern_id", internId),
  ]);

  const milestones = (milestonesRes.data ?? []) as Milestone[];
  const compMap = new Map<string, Completion>();
  for (const c of completionsRes.data ?? []) {
    if (c.milestone_id) compMap.set(c.milestone_id, { completed_at: c.completed_at, notes: c.notes });
  }

  return milestones.map((m) => {
    const c = compMap.get(m.id);
    return { ...m, completed_at: c?.completed_at ?? null, notes: c?.notes ?? null };
  });
}
