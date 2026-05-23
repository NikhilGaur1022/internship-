import { StatusBadge } from "@/components/ui/status-badge";
import type { BlockerStatus } from "../types";

export function BlockerStatusBadge({ status }: { status: BlockerStatus | null }) {
  const map = {
    open: { color: "amber" as const, label: "Open" },
    in_progress: { color: "blue" as const, label: "In Progress" },
    resolved: { color: "green" as const, label: "Resolved" },
  };
  const s = map[status ?? "open"];
  return <StatusBadge color={s.color} label={s.label} />;
}
