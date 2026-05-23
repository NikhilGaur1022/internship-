"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type Result = { ok: true } | { ok: false; error: string };

const schema = z.object({
  intern_id: z.string().uuid(),
  signal: z.enum(["strong_hire", "hire", "lean_no", "no_hire"]),
  justification: z.string().trim().min(20, "Justification needs at least 20 characters").max(1000),
});

export async function submitHireRecommendation(input: unknown): Promise<Result> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not authenticated" };

  const { error } = await supabase.from("hire_recommendations").upsert(
    {
      intern_id: parsed.data.intern_id,
      recommender_id: user.id,
      signal: parsed.data.signal,
      justification: parsed.data.justification,
    },
    { onConflict: "intern_id,recommender_id" },
  );

  if (error) return { ok: false, error: error.message };

  revalidatePath(`/performance/${parsed.data.intern_id}`);
  return { ok: true };
}
