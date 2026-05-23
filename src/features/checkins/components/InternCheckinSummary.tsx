import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ClipboardCheck } from "lucide-react";
import type { CheckinRow } from "../queries";

const FIELDS = [
  { key: "technical_rating", label: "Technical" },
  { key: "communication_rating", label: "Communication" },
  { key: "ownership_rating", label: "Ownership" },
  { key: "learning_velocity_rating", label: "Learning velocity" },
] as const;

function Bar({ value }: { value: number | null }) {
  const v = value ?? 0;
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-border">
        <div className="h-full bg-primary" style={{ width: `${(v / 5) * 100}%` }} />
      </div>
      <span className="text-xs tabular-nums text-muted-foreground">{v}/5</span>
    </div>
  );
}

export function InternCheckinSummary({ checkins }: { checkins: CheckinRow[] }) {
  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-base">Mentor check-ins</CardTitle>
      </CardHeader>
      <CardContent>
        {checkins.length === 0 ? (
          <EmptyState icon={ClipboardCheck} title="No check-ins yet" />
        ) : (
          <div className="space-y-4">
            {checkins.map((c) => (
              <div key={c.id} className="rounded-md border border-border p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium">Week of {format(new Date(c.week_of), "MMM d, yyyy")}</span>
                  {c.mentor_name && (
                    <span className="text-xs text-muted-foreground">{c.mentor_name}</span>
                  )}
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {FIELDS.map((f) => (
                    <div key={f.key} className="flex items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground">{f.label}</span>
                      <Bar value={c[f.key]} />
                    </div>
                  ))}
                </div>
                {c.notes && <p className="mt-2 text-sm text-muted-foreground">{c.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
