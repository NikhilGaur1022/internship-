"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type Result = { ok: true } | { ok: false; error: string };

const schema = z.object({ intern_id: z.string().uuid() });

export async function markExecReviewed(input: unknown): Promise<Result> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not authenticated" };

  const { error } = await supabase.from("engagement_events").insert({
    actor_id: user.id,
    kind: "exec_review",
    target_table: "profiles",
    target_id: parsed.data.intern_id,
  });

  if (error) return { ok: false, error: error.message };

  revalidatePath("/exec");
  return { ok: true };
}
