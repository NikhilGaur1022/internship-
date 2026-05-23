import "server-only";

import { format } from "date-fns";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getPerformanceSnapshot } from "@/features/performance/queries";
import { getInternProfileSnapshot } from "@/features/interns/queries";
import { getInternMilestoneTimeline } from "@/features/milestones/queries";
import { listHireRecommendations } from "@/features/hire-recommendations/queries";
import { SIGNAL_META } from "@/features/hire-recommendations/signals";

function esc(s: string | null | undefined): string {
  if (!s) return "";
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

type ReviewRow = { points: number | null; decision: string; remarks: string; created_at: string | null };
type LinkRow = { url: string; label: string | null };

/** Returns a self-contained, printable HTML document for an intern's final report. */
export async function buildReportHtml(internId: string): Promise<string | null> {
  const supabase = await createServerSupabaseClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, email, department")
    .eq("id", internId)
    .maybeSingle();
  if (!profile) return null;

  const [snapshot, profileSnap, milestones, hireRecs, reviewsRes, linksRes] = await Promise.all([
    getPerformanceSnapshot(internId),
    getInternProfileSnapshot(internId),
    getInternMilestoneTimeline(internId),
    listHireRecommendations(internId),
    supabase
      .from("reviews")
      .select("points, decision, remarks, created_at, daily_updates!inner(intern_id)")
      .eq("daily_updates.intern_id", internId)
      .order("created_at", { ascending: false }),
    supabase
      .from("update_links")
      .select("url, label, daily_updates!inner(intern_id)")
      .eq("daily_updates.intern_id", internId)
      .limit(20),
  ]);

  const reviews = (reviewsRes.data ?? []) as unknown as ReviewRow[];
  const links = (linksRes.data ?? []) as unknown as LinkRow[];

  const { kpis } = snapshot;
  const generatedAt = format(new Date(), "MMMM d, yyyy 'at' h:mm a");

  const metricRows = [
    ["Overall composite", `${kpis.overall} / 100`],
    ["Grade", kpis.grade],
    ["Avg review score", `${kpis.avg_score} / 100`],
    ["Submission rate", `${kpis.submission_rate}%`],
    ["On-time rate", `${kpis.on_time_rate}%`],
    ["Total points (8 wks)", String(kpis.weekly_points)],
    ["Scorecard", `${profileSnap.scorecard.score} / 100 (${profileSnap.scorecard.grade})`],
  ];

  const remarksHtml = reviews.length
    ? reviews
        .map(
          (r) => `<li><strong>${r.points ?? "—"}/10</strong> · ${esc(r.decision)}${
            r.created_at ? ` · ${esc(format(new Date(r.created_at), "MMM d, yyyy"))}` : ""
          }<br/>${esc(r.remarks)}</li>`,
        )
        .join("")
    : "<li class='muted'>No reviews recorded.</li>";

  const milestonesHtml = milestones.length
    ? milestones
        .map(
          (m) =>
            `<li>${m.completed_at ? "✓" : "○"} <strong>${esc(m.name)}</strong> (wk ${m.due_week})${
              m.completed_at ? ` — completed ${esc(format(new Date(m.completed_at), "MMM d, yyyy"))}` : " — pending"
            }</li>`,
        )
        .join("")
    : "<li class='muted'>No milestones defined.</li>";

  const hireHtml = hireRecs.length
    ? hireRecs
        .map(
          (h) =>
            `<li><strong>${esc(SIGNAL_META[h.signal].label)}</strong>${
              h.recommender_name ? ` — ${esc(h.recommender_name)}` : ""
            }<br/>${esc(h.justification)}</li>`,
        )
        .join("")
    : "<li class='muted'>No hire recommendations.</li>";

  const linksHtml = links.length
    ? links.map((l) => `<li><a href="${esc(l.url)}">${esc(l.label || l.url)}</a></li>`).join("")
    : "<li class='muted'>No work links submitted.</li>";

  const metricsHtml = metricRows
    .map(([k, v]) => `<tr><td>${esc(k)}</td><td class="num">${esc(v)}</td></tr>`)
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Intern Report · ${esc(profile.full_name)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: -apple-system, Segoe UI, Roboto, sans-serif; color: #111; background: #fff; margin: 0; padding: 40px; max-width: 820px; margin: 0 auto; line-height: 1.5; }
  header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111; padding-bottom: 16px; margin-bottom: 24px; }
  h1 { font-size: 24px; margin: 0; }
  h2 { font-size: 15px; text-transform: uppercase; letter-spacing: 0.05em; color: #444; margin: 28px 0 10px; border-bottom: 1px solid #ddd; padding-bottom: 4px; }
  .sub { color: #555; font-size: 14px; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  td { padding: 6px 0; border-bottom: 1px solid #eee; }
  td.num { text-align: right; font-variant-numeric: tabular-nums; font-weight: 600; }
  ul { padding-left: 18px; font-size: 14px; }
  li { margin-bottom: 8px; }
  .muted { color: #999; list-style: none; margin-left: -18px; }
  a { color: #1d4ed8; }
  .actions { margin-bottom: 20px; }
  button { font: inherit; padding: 8px 16px; border: 1px solid #111; background: #111; color: #fff; border-radius: 6px; cursor: pointer; }
  @media print { .actions { display: none; } body { padding: 0; } }
</style>
</head>
<body>
  <div class="actions"><button onclick="window.print()">Export PDF</button></div>
  <header>
    <div>
      <h1>${esc(profile.full_name)}</h1>
      <div class="sub">${esc(profile.department)} · ${esc(profile.email)}</div>
      <div class="sub">${profileSnap.mentor_name ? `Mentor: ${esc(profileSnap.mentor_name)}` : ""}${
        profileSnap.week && profileSnap.total_weeks ? ` · Week ${profileSnap.week}/${profileSnap.total_weeks}` : ""
      }</div>
    </div>
    <div class="sub">Generated ${esc(generatedAt)}</div>
  </header>

  <h2>Performance Metrics</h2>
  <table>${metricsHtml}</table>

  <h2>Manager Remarks</h2>
  <ul>${remarksHtml}</ul>

  <h2>Milestones</h2>
  <ul>${milestonesHtml}</ul>

  <h2>Hire Recommendations</h2>
  <ul>${hireHtml}</ul>

  <h2>Sample Work</h2>
  <ul>${linksHtml}</ul>
</body>
</html>`;
}
