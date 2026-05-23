import { TrendingUp, TrendingDown, Minus, Trophy, AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { GradeBadge } from "@/features/performance/components/GradeBadge";
import { cn } from "@/lib/utils";
import type { InternProfileSnapshot, Trend } from "../queries";

function TrendBadge({ trend }: { trend: Trend }) {
  const map = {
    up: { Icon: TrendingUp, color: "text-success", label: "Improving" },
    down: { Icon: TrendingDown, color: "text-danger", label: "Declining" },
    flat: { Icon: Minus, color: "text-muted-foreground", label: "Steady" },
  }[trend];
  const { Icon } = map;
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm font-medium", map.color)}>
      <Icon className="h-4 w-4" /> {map.label}
    </span>
  );
}

export function InternProfileCard({ snapshot }: { snapshot: InternProfileSnapshot }) {
  const { intern, mentor_name, week, total_weeks, scorecard, trend, wins, concern } = snapshot;
  const initials = intern.full_name
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Card className="border-border bg-card">
      <CardContent className="space-y-5 py-5">
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16">
            {intern.avatar_url && <AvatarImage src={intern.avatar_url} alt={intern.full_name} />}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h2 className="text-lg font-semibold">{intern.full_name}</h2>
            <p className="text-sm text-muted-foreground">
              {intern.department ?? "—"}
              {mentor_name && <> · Mentor: {mentor_name}</>}
              {week && total_weeks && <> · Week {week}/{total_weeks}</>}
            </p>
            <div className="mt-2">
              <TrendBadge trend={trend} />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <GradeBadge grade={scorecard.grade} />
            <div className="text-right">
              <p className="text-2xl font-semibold tabular-nums">{scorecard.score}</p>
              <p className="text-xs text-muted-foreground">scorecard /100</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-success">
              <Trophy className="h-3.5 w-3.5" /> Top wins
            </p>
            {wins.length === 0 ? (
              <p className="text-sm text-muted-foreground">No reviews yet.</p>
            ) : (
              <ul className="space-y-1.5">
                {wins.map((w) => (
                  <li key={w.id} className="text-sm">
                    <span className="font-medium tabular-nums text-success">{w.points}/10</span>{" "}
                    <span className="text-muted-foreground">{w.remarks}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-warning">
              <AlertTriangle className="h-3.5 w-3.5" /> Top concern
            </p>
            {concern.needs_revision_count > 0 && (
              <p className="text-sm">
                <span className="font-medium text-warning">{concern.needs_revision_count}</span>{" "}
                <span className="text-muted-foreground">submission(s) needed revision</span>
              </p>
            )}
            {concern.lowest ? (
              <p className="mt-1 text-sm">
                <span className="font-medium tabular-nums text-danger">{concern.lowest.points}/10</span>{" "}
                <span className="text-muted-foreground">{concern.lowest.remarks}</span>
              </p>
            ) : (
              concern.needs_revision_count === 0 && (
                <p className="text-sm text-muted-foreground">No concerns flagged.</p>
              )
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
