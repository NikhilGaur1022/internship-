"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Users, FolderKanban, Gauge } from "lucide-react";
import { TeamComparisonChart } from "./TeamComparisonChart";
import { WorkloadChart } from "./WorkloadChart";
import type { OrgKpis, TeamComparisonRow, ProjectHealthRow, WorkloadRow } from "../queries";

function Kpi({ label, value, suffix }: { label: string; value: number | string; suffix?: string }) {
  return (
    <Card className="border-border bg-card">
      <CardContent className="py-4">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-1 text-2xl font-semibold tabular-nums">
          {value}
          {suffix && <span className="text-base text-muted-foreground">{suffix}</span>}
        </p>
      </CardContent>
    </Card>
  );
}

const PROJECT_STATUS_COLOR = {
  active: "blue",
  completed: "green",
  on_hold: "amber",
} as const;

function deltaLabel(d: number | null): { color: "green" | "amber" | "red" | "gray"; text: string } {
  if (d === null) return { color: "gray", text: "—" };
  if (d < 0) return { color: "red", text: `${Math.abs(d)}d overdue` };
  if (d <= 3) return { color: "amber", text: `${d}d left` };
  return { color: "green", text: `${d}d left` };
}

export function AnalyticsTabs({
  kpis,
  team,
  projects,
  workload,
}: {
  kpis: OrgKpis;
  team: TeamComparisonRow[];
  projects: ProjectHealthRow[];
  workload: WorkloadRow[];
}) {
  return (
    <Tabs defaultValue="team">
      <TabsList>
        <TabsTrigger value="team">Team Comparison</TabsTrigger>
        <TabsTrigger value="projects">Project Health</TabsTrigger>
        <TabsTrigger value="workload">Workload</TabsTrigger>
      </TabsList>

      {/* Team Comparison */}
      <TabsContent value="team" className="space-y-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Kpi label="Interns" value={kpis.intern_count} />
          <Kpi label="Avg score" value={kpis.avg_score} suffix="/100" />
          <Kpi label="Submission rate (7d)" value={kpis.submission_rate} suffix="%" />
          <Kpi label="Active blockers" value={kpis.active_blockers} />
        </div>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-base">Points & avg score by intern</CardTitle>
          </CardHeader>
          <CardContent>
            {team.length === 0 ? (
              <EmptyState icon={Users} title="No interns yet" />
            ) : (
              <TeamComparisonChart data={team} />
            )}
          </CardContent>
        </Card>

        {team.length > 0 && (
          <Card className="border-border bg-card">
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th className="px-4 py-2.5 font-medium">Intern</th>
                    <th className="px-4 py-2.5 text-right font-medium">Points</th>
                    <th className="px-4 py-2.5 text-right font-medium">Avg score</th>
                    <th className="px-4 py-2.5 text-right font-medium">Submissions (30d)</th>
                  </tr>
                </thead>
                <tbody>
                  {team.map((r) => (
                    <tr key={r.id} className="border-b border-border last:border-0">
                      <td className="px-4 py-2.5">{r.name}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{r.points}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{r.avg_score}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{r.submissions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}
      </TabsContent>

      {/* Project Health */}
      <TabsContent value="projects" className="space-y-6">
        <Card className="border-border bg-card">
          <CardContent className="p-0">
            {projects.length === 0 ? (
              <div className="p-6">
                <EmptyState icon={FolderKanban} title="No projects yet" />
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th className="px-4 py-2.5 font-medium">Project</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 text-right font-medium">% done</th>
                    <th className="px-4 py-2.5 text-right font-medium">Tasks</th>
                    <th className="px-4 py-2.5 font-medium">Due</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((p) => {
                    const d = deltaLabel(p.delta_days);
                    return (
                      <tr key={p.id} className="border-b border-border last:border-0">
                        <td className="px-4 py-2.5">{p.name}</td>
                        <td className="px-4 py-2.5">
                          <StatusBadge
                            color={PROJECT_STATUS_COLOR[p.status as keyof typeof PROJECT_STATUS_COLOR] ?? "gray"}
                            label={p.status.replace("_", " ")}
                          />
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-border">
                              <div className="h-full bg-primary" style={{ width: `${p.pct_done}%` }} />
                            </div>
                            <span className="tabular-nums">{p.pct_done}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">
                          {p.done_tasks}/{p.total_tasks}
                        </td>
                        <td className="px-4 py-2.5">
                          <StatusBadge color={d.color} label={d.text} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* Workload */}
      <TabsContent value="workload" className="space-y-6">
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-base">Active tasks per intern</CardTitle>
            <p className="text-xs text-muted-foreground">Red line = overload threshold (5).</p>
          </CardHeader>
          <CardContent>
            {workload.length === 0 ? (
              <EmptyState icon={Gauge} title="No interns yet" />
            ) : (
              <WorkloadChart data={workload} />
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
