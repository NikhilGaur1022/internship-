"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type Result = { ok: true } | { ok: false; error: string };

const completeSchema = z.object({
  milestone_id: z.string().uuid(),
  intern_id: z.string().uuid(),
  notes: z.string().trim().max(1000).optional(),
});

export async function markMilestoneComplete(input: unknown): Promise<Result> {
  const parsed = completeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("milestone_completions").insert({
    milestone_id: parsed.data.milestone_id,
    intern_id: parsed.data.intern_id,
    completed_at: new Date().toISOString(),
    notes: parsed.data.notes || null,
  });

  if (error) {
    if (error.code === "23505") return { ok: false, error: "Already marked complete" };
    return { ok: false, error: error.message };
  }

  revalidatePath("/cohorts", "layout");
  return { ok: true };
}

const milestoneSchema = z.object({
  cohort_id: z.string().uuid(),
  name: z.string().trim().min(1, "Name required").max(120, "Max 120 chars"),
  description: z.string().trim().max(500).optional(),
  due_week: z.number().int().min(1, "Week ≥ 1").max(52, "Week ≤ 52"),
});

export async function createMilestone(input: unknown): Promise<Result> {
  const parsed = milestoneSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const supabase = await createServerSupabaseClient();

  const { data: last } = await supabase
    .from("milestones")
    .select("order_index")
    .eq("cohort_id", parsed.data.cohort_id)
    .order("order_index", { ascending: false })
    .limit(1)
    .maybeSingle();
  const order_index = (last?.order_index ?? -1) + 1;

  const { error } = await supabase.from("milestones").insert({
    cohort_id: parsed.data.cohort_id,
    name: parsed.data.name,
    description: parsed.data.description || null,
    due_week: parsed.data.due_week,
    order_index,
  });

  if (error) return { ok: false, error: error.message };

  revalidatePath(`/cohorts/${parsed.data.cohort_id}/milestones`);
  return { ok: true };
}
