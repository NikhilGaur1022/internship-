import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { MessageSquare } from "lucide-react";
import { PerformanceChart } from "./PerformanceChart";
import { GradeBadge } from "./GradeBadge";
import { UpdateStatusBadge } from "@/features/daily-updates/components/UpdateStatusBadge";
import type { PerformanceSnapshot } from "../queries";
import type { UpdateStatus } from "@/features/daily-updates/types";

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

export function PerformanceView({ snapshot }: { snapshot: PerformanceSnapshot }) {
  const { kpis, weekly, remarks } = snapshot;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi label="Total points (8 wks)" value={kpis.weekly_points} />
        <Kpi label="Avg score" value={kpis.avg_score} suffix="/100" />
        <Kpi label="Submission rate" value={kpis.submission_rate} suffix="%" />
        <Kpi label="On-time rate" value={kpis.on_time_rate} suffix="%" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-border bg-card lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Points by week</CardTitle>
          </CardHeader>
          <CardContent>
            <PerformanceChart data={weekly} />
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-base">Overall grade</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-4">
            <GradeBadge grade={kpis.grade} />
            <div>
              <p className="text-2xl font-semibold tabular-nums">{kpis.overall}</p>
              <p className="text-xs text-muted-foreground">composite / 100</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-base">Recent remarks</CardTitle>
        </CardHeader>
        <CardContent>
          {remarks.length === 0 ? (
            <EmptyState icon={MessageSquare} title="No remarks yet" />
          ) : (
            <div className="space-y-3">
              {remarks.map((r) => (
                <div key={r.id} className="rounded-md border border-border p-3">
                  <div className="flex items-center justify-between">
                    <UpdateStatusBadge status={r.decision as UpdateStatus} />
                    <span className="text-sm font-medium tabular-nums">{r.points}/10</span>
                  </div>
                  <p className="mt-1.5 text-sm">{r.remarks}</p>
                  {r.created_at && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {format(new Date(r.created_at), "MMM d, yyyy")}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
