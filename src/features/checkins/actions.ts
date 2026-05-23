"use server";

import { revalidatePath } from "next/cache";
import { startOfWeek, format } from "date-fns";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type Result = { ok: true } | { ok: false; error: string };

const rating = z.number().int().min(1, "Rate 1–5").max(5, "Rate 1–5");

const schema = z.object({
  intern_id: z.string().uuid(),
  technical_rating: rating,
  communication_rating: rating,
  ownership_rating: rating,
  learning_velocity_rating: rating,
  notes: z.string().trim().max(1000).optional(),
});

export async function submitWeeklyCheckin(input: unknown): Promise<Result> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not authenticated" };

  const week_of = format(startOfWeek(new Date(), { weekStartsOn: 1 }), "yyyy-MM-dd");

  const { error } = await supabase.from("weekly_checkins").insert({
    intern_id: parsed.data.intern_id,
    mentor_id: user.id,
    week_of,
    technical_rating: parsed.data.technical_rating,
    communication_rating: parsed.data.communication_rating,
    ownership_rating: parsed.data.ownership_rating,
    learning_velocity_rating: parsed.data.learning_velocity_rating,
    notes: parsed.data.notes || null,
  });

  if (error) {
    if (error.code === "23505") return { ok: false, error: "Already checked in this week" };
    return { ok: false, error: error.message };
  }

  revalidatePath("/checkins");
  return { ok: true };
}
