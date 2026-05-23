import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { AssignedTask, DailyUpdate, UpdateWithDetails } from "./types";

export async function getTodayUpdateForUser(userId: string): Promise<DailyUpdate | null> {
  const supabase = await createServerSupabaseClient();
  const today = new Date().toISOString().slice(0, 10);
  const { data } = await supabase
    .from("daily_updates")
    .select("*")
    .eq("intern_id", userId)
    .eq("for_date", today)
    .maybeSingle();
  return data;
}

export async function listUpdatesForUser(
  userId: string,
  limit = 30
): Promise<UpdateWithDetails[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("daily_updates")
    .select(
      "*, update_links(*), update_attachments(*), reviews(*), task:tasks(id, title)"
    )
    .eq("intern_id", userId)
    .order("for_date", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data ?? []).map((u) => ({
    ...u,
    task: u.task ?? null,
  })) as UpdateWithDetails[];
}

export async function listAssignedTasks(userId: string): Promise<AssignedTask[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("id, title, project_id")
    .eq("assignee_id", userId)
    .neq("status", "done")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}
