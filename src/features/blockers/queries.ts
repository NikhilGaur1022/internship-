import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { BlockerRow, BlockerScope, BlockerStatus } from "./types";

export async function listBlockers(opts: {
  scope: BlockerScope;
  status?: BlockerStatus;
}): Promise<BlockerRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  let q = supabase
    .from("blockers")
    .select("*, raiser:profiles!blockers_raised_by_fkey(id, full_name)")
    .order("created_at", { ascending: false });

  // RLS already limits visibility (own / mentees / all). "mine" narrows further.
  if (opts.scope === "mine" && user) q = q.eq("raised_by", user.id);
  if (opts.status) q = q.eq("status", opts.status);

  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []).map((b) => ({ ...b, raiser: b.raiser ?? null }));
}
