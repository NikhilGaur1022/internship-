import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { EngagementDay } from "../engagement-queries";

function shade(count: number, max: number): string {
  if (count === 0) return "bg-secondary";
  const ratio = max === 0 ? 0 : count / max;
  if (ratio > 0.66) return "bg-success";
  if (ratio > 0.33) return "bg-success/60";
  return "bg-success/30";
}

const KIND_LABELS: Record<string, string> = {
  daily_update: "updates",
  task_comment: "comments",
  blocker: "blockers",
};

function tooltip(day: EngagementDay): string {
  const date = format(new Date(day.date), "MMM d");
  if (day.total === 0) return `${date}: no activity`;
  const parts = Object.entries(day.by_kind).map(([k, v]) => `${v} ${KIND_LABELS[k] ?? k}`);
  return `${date}: ${parts.join(", ")}`;
}

export function EngagementHeatmap({ data }: { data: EngagementDay[] }) {
  const max = data.reduce((m, d) => Math.max(m, d.total), 0);

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-base">Engagement (last 30 days)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-1.5">
          {data.map((d) => (
            <div
              key={d.date}
              title={tooltip(d)}
              className={cn("h-6 w-6 rounded-sm", shade(d.total, max))}
            />
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <span>Less</span>
          <span className="h-3 w-3 rounded-sm bg-secondary" />
          <span className="h-3 w-3 rounded-sm bg-success/30" />
          <span className="h-3 w-3 rounded-sm bg-success/60" />
          <span className="h-3 w-3 rounded-sm bg-success" />
          <span>More</span>
        </div>
      </CardContent>
    </Card>
  );
}
