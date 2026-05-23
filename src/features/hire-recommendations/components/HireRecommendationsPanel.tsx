import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ThumbsUp } from "lucide-react";
import { HireRecommendationDialog } from "./HireRecommendationDialog";
import { SIGNAL_META } from "../signals";
import type { HireRecommendationRow } from "../queries";

export function HireRecommendationsPanel({
  internId,
  internName,
  recommendations,
  canRecommend,
}: {
  internId: string;
  internName: string;
  recommendations: HireRecommendationRow[];
  canRecommend: boolean;
}) {
  // tally for a quick consensus read
  const tally = recommendations.reduce<Record<string, number>>((acc, r) => {
    acc[r.signal] = (acc[r.signal] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base">Hire recommendations</CardTitle>
        {canRecommend && <HireRecommendationDialog internId={internId} internName={internName} />}
      </CardHeader>
      <CardContent>
        {recommendations.length === 0 ? (
          <EmptyState icon={ThumbsUp} title="No recommendations yet" />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(Object.keys(SIGNAL_META) as (keyof typeof SIGNAL_META)[]).map((sig) =>
                tally[sig] ? (
                  <StatusBadge key={sig} color={SIGNAL_META[sig].color} label={`${SIGNAL_META[sig].label} · ${tally[sig]}`} />
                ) : null,
              )}
            </div>
            <div className="space-y-3">
              {recommendations.map((r) => (
                <div key={r.id} className="rounded-md border border-border p-3">
                  <div className="mb-1.5 flex items-center justify-between">
                    <StatusBadge color={SIGNAL_META[r.signal].color} label={SIGNAL_META[r.signal].label} />
                    <span className="text-xs text-muted-foreground">
                      {r.recommender_name ?? "Unknown"}
                      {r.created_at && ` · ${format(new Date(r.created_at), "MMM d, yyyy")}`}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{r.justification}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
