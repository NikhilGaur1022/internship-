import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { ReviewQueueRow, ReviewScope, UpdateForReview } from "./types";

// RLS scopes daily_updates to the caller's mentees (is_mentor_of) or all (director),
// so a plain select returns exactly the rows this reviewer may act on.
export async function listReviewableUpdates(scope: ReviewScope): Promise<ReviewQueueRow[]> {
  const supabase = await createServerSupabaseClient();
  let q = supabase
    .from("daily_updates")
    .select("id, for_date, status, work_done, intern:profiles!daily_updates_intern_id_fkey(id, full_name), reviews(id)")
    .order("for_date", { ascending: false });

  if (scope === "pending") q = q.eq("status", "pending");
  if (scope === "done") q = q.neq("status", "pending");

  const { data, error } = await q;
  if (error) throw error;

  return (data ?? []).map((u) => ({
    id: u.id,
    for_date: u.for_date,
    status: u.status,
    work_done: u.work_done,
    intern: u.intern ?? null,
    reviewed: !!u.reviews,
  }));
}

export async function getUpdateForReview(updateId: string): Promise<UpdateForReview | null> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("daily_updates")
    .select(
      "id, intern_id, work_done, next_day_plan, hours_spent, has_blocker, for_date, status, intern:profiles!daily_updates_intern_id_fkey(id, full_name), task:tasks(id, title), update_links(id, url, label), update_attachments(id, file_name), reviews(*)"
    )
    .eq("id", updateId)
    .single();

  if (error) return null;
  return {
    ...data,
    intern: data.intern ?? null,
    task: data.task ?? null,
    review: data.reviews ?? null,
  } as UpdateForReview;
}
