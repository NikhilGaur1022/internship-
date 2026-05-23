import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Users } from "lucide-react";
import { PeerReviewDialog } from "./PeerReviewDialog";
import type { PeerOption } from "../queries";

export function GiveFeedbackCard({ self, peers }: { self: PeerOption; peers: PeerOption[] }) {
  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-base">Give feedback</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between rounded-md border border-border p-3">
          <span className="text-sm font-medium">Self reflection</span>
          <PeerReviewDialog subjectId={self.id} subjectName={self.name} isSelf triggerLabel="Self review" />
        </div>

        {peers.length === 0 ? (
          <EmptyState icon={Users} title="No cohort peers" description="Peer feedback unlocks when your cohort has others." />
        ) : (
          peers.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-md border border-border p-3">
              <span className="text-sm">{p.name}</span>
              <PeerReviewDialog subjectId={p.id} subjectName={p.name} />
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
