import "server-only";

import { createServerSupabaseClient } from "@/lib/supabase/server";

export type NotificationRow = {
  id: string;
  kind: string;
  payload: Record<string, unknown> | null;
  read_at: string | null;
  created_at: string | null;
};

export async function listNotifications(): Promise<NotificationRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("notifications")
    .select("id, kind, payload, read_at, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  return ((data ?? []) as unknown as NotificationRow[]).map((n) => ({
    id: n.id,
    kind: n.kind,
    payload: (n.payload as Record<string, unknown> | null) ?? null,
    read_at: n.read_at,
    created_at: n.created_at,
  }));
}
