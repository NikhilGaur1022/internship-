import { StatusBadge } from "@/components/ui/status-badge";
import type { UpdateStatus } from "../types";

export function UpdateStatusBadge({ status }: { status: UpdateStatus | null }) {
  const map = {
    pending: { color: "gray" as const, label: "Pending" },
    approved: { color: "green" as const, label: "Approved" },
    needs_revision: { color: "amber" as const, label: "Needs Revision" },
    rejected: { color: "red" as const, label: "Rejected" },
  };
  const s = map[status ?? "pending"];
  return <StatusBadge color={s.color} label={s.label} />;
}
