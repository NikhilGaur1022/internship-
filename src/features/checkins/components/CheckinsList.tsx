import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Users } from "lucide-react";
import { CheckinDialog } from "./CheckinDialog";
import type { AssignedIntern } from "../queries";

function initialsOf(name: string) {
  return name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
}

export function CheckinsList({ interns }: { interns: AssignedIntern[] }) {
  if (interns.length === 0) {
    return <EmptyState icon={Users} title="No assigned interns" description="You are not a mentor for any intern yet." />;
  }
  return (
    <Card className="border-border bg-card">
      <CardContent className="divide-y divide-border p-0">
        {interns.map((i) => (
          <div key={i.intern_id} className="flex items-center gap-3 px-4 py-3">
            <Avatar className="h-9 w-9">
              {i.avatar_url && <AvatarImage src={i.avatar_url} alt={i.name} />}
              <AvatarFallback>{initialsOf(i.name)}</AvatarFallback>
            </Avatar>
            <span className="flex-1 text-sm font-medium">{i.name}</span>
            {i.done_this_week ? (
              <StatusBadge color="green" label="Done this week" />
            ) : (
              <>
                <StatusBadge color="amber" label="Pending" />
                <CheckinDialog internId={i.intern_id} internName={i.name} />
              </>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
