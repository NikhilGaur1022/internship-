import { ClipboardList } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { UpdateHistoryItem } from "./UpdateHistoryItem";
import type { UpdateWithDetails } from "../types";

export function UpdateHistoryList({ updates }: { updates: UpdateWithDetails[] }) {
  if (updates.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No updates yet"
        description="Submit your first daily update using the form."
      />
    );
  }
  return (
    <div className="space-y-2">
      {updates.map((u) => (
        <UpdateHistoryItem key={u.id} update={u} />
      ))}
    </div>
  );
}
