import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { MessagesSquare } from "lucide-react";
import type { PeerReviewRow } from "../queries";

function RatingPair({ tech, collab }: { tech: number | null; collab: number | null }) {
  return (
    <div className="flex gap-4 text-xs text-muted-foreground">
      <span>
        Technical <span className="font-medium tabular-nums text-foreground">{tech ?? "—"}/5</span>
      </span>
      <span>
        Collaboration <span className="font-medium tabular-nums text-foreground">{collab ?? "—"}/5</span>
      </span>
    </div>
  );
}

export function PeerReviewsCard({ reviews }: { reviews: PeerReviewRow[] }) {
  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-base">Peer &amp; self reviews</CardTitle>
      </CardHeader>
      <CardContent>
        {reviews.length === 0 ? (
          <EmptyState icon={MessagesSquare} title="No peer reviews yet" />
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="rounded-md border border-border p-3">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-sm font-medium">{r.reviewer_label}</span>
                  {r.created_at && (
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(r.created_at), "MMM d, yyyy")}
                    </span>
                  )}
                </div>
                <RatingPair tech={r.technical_rating} collab={r.collaboration_rating} />
                {r.comments && <p className="mt-1.5 text-sm text-muted-foreground">{r.comments}</p>}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
