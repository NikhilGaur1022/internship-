import { format } from "date-fns";
import { Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Flag } from "lucide-react";
import { MarkCompleteDialog } from "./MarkCompleteDialog";
import type { MilestoneBoard as Board } from "../queries";

export function MilestoneBoard({ board, canMark }: { board: Board; canMark: boolean }) {
  if (board.milestones.length === 0) {
    return <EmptyState icon={Flag} title="No milestones yet" description="Add the first checkpoint for this cohort." />;
  }
  if (board.interns.length === 0) {
    return <EmptyState icon={Flag} title="No interns in this cohort" />;
  }

  return (
    <Card className="border-border bg-card">
      <CardContent className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className="sticky left-0 bg-card px-4 py-2.5 font-medium">Intern</th>
              {board.milestones.map((m) => (
                <th key={m.id} className="px-4 py-2.5 text-center font-medium">
                  <div>{m.name}</div>
                  <div className="font-normal text-muted-foreground/70">wk {m.due_week}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {board.interns.map((intern) => (
              <tr key={intern.intern_id} className="border-b border-border last:border-0">
                <td className="sticky left-0 bg-card px-4 py-2.5 font-medium">{intern.name}</td>
                {board.milestones.map((m) => {
                  const c = intern.completions[m.id];
                  return (
                    <td key={m.id} className="px-4 py-2.5 text-center">
                      {c ? (
                        <span
                          className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-success/15 text-success"
                          title={c.completed_at ? format(new Date(c.completed_at), "MMM d, yyyy") : "Complete"}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      ) : canMark ? (
                        <MarkCompleteDialog
                          milestoneId={m.id}
                          internId={intern.intern_id}
                          milestoneName={m.name}
                          internName={intern.name}
                        />
                      ) : (
                        <span className="text-muted-foreground/40">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
