import { format } from "date-fns";
import { Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Flag } from "lucide-react";
import { cn } from "@/lib/utils";
import type { InternMilestone } from "../queries";

export function InternMilestoneTimeline({ milestones }: { milestones: InternMilestone[] }) {
  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-base">Milestones</CardTitle>
      </CardHeader>
      <CardContent>
        {milestones.length === 0 ? (
          <EmptyState icon={Flag} title="No milestones defined" />
        ) : (
          <ol className="relative space-y-5 border-l border-border pl-6">
            {milestones.map((m) => {
              const done = !!m.completed_at;
              return (
                <li key={m.id} className="relative">
                  <span
                    className={cn(
                      "absolute -left-[31px] flex h-5 w-5 items-center justify-center rounded-full border",
                      done ? "border-success bg-success/15 text-success" : "border-border bg-card text-transparent",
                    )}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                  <div className="flex items-center justify-between">
                    <p className={cn("text-sm font-medium", !done && "text-muted-foreground")}>{m.name}</p>
                    <span className="text-xs text-muted-foreground">wk {m.due_week}</span>
                  </div>
                  {m.description && <p className="text-xs text-muted-foreground">{m.description}</p>}
                  {done && m.completed_at && (
                    <p className="mt-0.5 text-xs text-success">
                      Completed {format(new Date(m.completed_at), "MMM d, yyyy")}
                    </p>
                  )}
                  {done && m.notes && <p className="text-xs text-muted-foreground">{m.notes}</p>}
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
