import { createServerSupabaseClient } from "@/lib/supabase/server";
import { TopbarMenu } from "./TopbarMenu";

export async function Topbar() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  let unreadCount = 0;
  if (user) {
    const { count } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .is("read_at", null);
    unreadCount = count ?? 0;
  }

  return (
    <header className="h-14 flex items-center justify-end gap-4 border-b border-border bg-card px-6">
      <TopbarMenu unreadCount={unreadCount} />
    </header>
  );
}
