import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { buildReportHtml } from "@/features/reports/server";

export async function GET(_request: Request, { params }: { params: Promise<{ internId: string }> }) {
  const { internId } = await params;

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: viewer } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!viewer || (viewer.role !== "director" && viewer.role !== "manager")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const html = await buildReportHtml(internId);
  if (!html) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return new NextResponse(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
