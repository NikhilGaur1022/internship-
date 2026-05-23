"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type Result = { ok: boolean; error?: string; id?: string };

const linkSchema = z.object({
  url: z.string().regex(/^https?:\/\//, "Links must start with http(s)://"),
  label: z.string().max(120).optional(),
});

const attachmentSchema = z.object({
  storage_path: z.string(),
  file_name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int().nonnegative(),
});

const submitSchema = z.object({
  task_id: z.string().uuid().nullable().optional(),
  work_done: z.string().min(10, "Work done must be at least 10 characters"),
  next_day_plan: z.string().max(2000).optional(),
  hours_spent: z.number().min(0).max(24).nullable().optional(),
  has_blocker: z.boolean().optional(),
  links: z.array(linkSchema).max(10).optional(),
  attachments: z.array(attachmentSchema).max(5).optional(),
});

export async function submitDailyUpdate(input: unknown): Promise<Result> {
  const parsed = submitSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not authenticated" };

  const { links, attachments, ...fields } = parsed.data;

  const { data, error } = await supabase
    .from("daily_updates")
    .insert({
      intern_id: user.id,
      task_id: fields.task_id || null,
      work_done: fields.work_done,
      next_day_plan: fields.next_day_plan || null,
      hours_spent: fields.hours_spent ?? null,
      has_blocker: fields.has_blocker ?? false,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") return { ok: false, error: "You already submitted an update today" };
    return { ok: false, error: error.message };
  }

  if (links?.length) {
    const { error: le } = await supabase
      .from("update_links")
      .insert(links.map((l) => ({ update_id: data.id, url: l.url, label: l.label || null })));
    if (le) return { ok: false, error: le.message };
  }

  if (attachments?.length) {
    const { error: ae } = await supabase
      .from("update_attachments")
      .insert(attachments.map((a) => ({ update_id: data.id, ...a })));
    if (ae) return { ok: false, error: ae.message };
  }

  revalidatePath("/daily-updates");
  revalidatePath("/dashboard");
  return { ok: true, id: data.id };
}

const updateSchema = z.object({
  id: z.string().uuid(),
  work_done: z.string().min(10).optional(),
  next_day_plan: z.string().max(2000).nullable().optional(),
  hours_spent: z.number().min(0).max(24).nullable().optional(),
  has_blocker: z.boolean().optional(),
});

export async function updatePendingDailyUpdate(input: unknown): Promise<Result> {
  const parsed = updateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const { id, ...fields } = parsed.data;
  const supabase = await createServerSupabaseClient();

  // RLS already restricts to own pending rows; double-check status to give a clear message
  const { data: existing } = await supabase
    .from("daily_updates")
    .select("status")
    .eq("id", id)
    .maybeSingle();
  if (!existing) return { ok: false, error: "Update not found" };
  if (existing.status !== "pending")
    return { ok: false, error: "Only pending updates can be edited" };

  const { error } = await supabase.from("daily_updates").update(fields).eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/daily-updates");
  return { ok: true };
}
