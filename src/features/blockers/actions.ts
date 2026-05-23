"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

type Result = { ok: boolean; error?: string };
type BlockerUpdate = Database["public"]["Tables"]["blockers"]["Update"];

const raiseSchema = z.object({
  title: z.string().min(1).max(120),
  type: z.enum(["technical", "access", "dependency", "other"]),
  description: z.string().min(10, "Description must be at least 10 characters"),
  task_id: z.string().uuid().nullable().optional(),
});

export async function raiseBlocker(input: unknown): Promise<Result> {
  const parsed = raiseSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not authenticated" };

  const { error } = await supabase.from("blockers").insert({
    raised_by: user.id,
    title: parsed.data.title,
    type: parsed.data.type,
    description: parsed.data.description,
    task_id: parsed.data.task_id || null,
  });
  if (error) return { ok: false, error: error.message };

  revalidatePath("/blockers");
  return { ok: true };
}

export async function updateBlockerStatus(
  id: string,
  status: "open" | "in_progress" | "resolved"
): Promise<Result> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  const patch: BlockerUpdate = { status };
  if (status === "resolved") {
    patch.resolved_at = new Date().toISOString();
    patch.resolved_by = user?.id ?? null;
  } else {
    patch.resolved_at = null;
    patch.resolved_by = null;
  }

  const { error } = await supabase.from("blockers").update(patch).eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/blockers");
  return { ok: true };
}
