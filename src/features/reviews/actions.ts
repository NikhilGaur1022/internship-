"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type Result = { ok: boolean; error?: string };

const schema = z.object({
  update_id: z.string().uuid(),
  decision: z.enum(["approved", "needs_revision", "rejected"]),
  points: z.number().int().min(0).max(10),
  remarks: z.string().min(1, "Remarks are required").max(2000),
});

export async function submitReview(input: unknown): Promise<Result> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not authenticated" };

  const { data: update } = await supabase
    .from("daily_updates")
    .select("intern_id")
    .eq("id", parsed.data.update_id)
    .maybeSingle();
  if (!update) return { ok: false, error: "Update not found" };
  if (update.intern_id === user.id) return { ok: false, error: "You cannot review your own update" };

  const { data: existing } = await supabase
    .from("reviews")
    .select("id")
    .eq("update_id", parsed.data.update_id)
    .maybeSingle();
  if (existing) return { ok: false, error: "This update has already been reviewed" };

  const { error } = await supabase.from("reviews").insert({
    update_id: parsed.data.update_id,
    reviewer_id: user.id,
    decision: parsed.data.decision,
    points: parsed.data.points,
    remarks: parsed.data.remarks,
  });
  if (error) return { ok: false, error: error.message };

  revalidatePath("/reviews");
  revalidatePath("/performance");
  return { ok: true };
}
