"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type Result = { ok: true } | { ok: false; error: string };

const rating = z.number().int().min(1, "Rate 1–5").max(5, "Rate 1–5");

const schema = z.object({
  subject_id: z.string().uuid(),
  technical_rating: rating,
  collaboration_rating: rating,
  comments: z.string().trim().max(1000).optional(),
});

export async function submitPeerReview(input: unknown): Promise<Result> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not authenticated" };

  const is_self = user.id === parsed.data.subject_id;

  const { error } = await supabase.from("peer_reviews").insert({
    subject_id: parsed.data.subject_id,
    reviewer_id: user.id,
    milestone_id: null,
    is_self,
    technical_rating: parsed.data.technical_rating,
    collaboration_rating: parsed.data.collaboration_rating,
    comments: parsed.data.comments || null,
  });

  if (error) {
    if (error.code === "23505") return { ok: false, error: "Already reviewed" };
    return { ok: false, error: error.message };
  }

  revalidatePath("/performance", "layout");
  return { ok: true };
}
