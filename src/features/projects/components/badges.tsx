import { StatusBadge } from "@/components/ui/status-badge";
import type { ProjectStatus, TaskPriority, TaskStatus } from "../types";

export function PriorityBadge({ priority }: { priority: TaskPriority | null }) {
  const map = {
    high: { color: "red" as const, label: "High" },
    medium: { color: "amber" as const, label: "Medium" },
    low: { color: "gray" as const, label: "Low" },
  };
  const p = map[priority ?? "medium"];
  return <StatusBadge color={p.color} label={p.label} />;
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus | null }) {
  const map = {
    active: { color: "blue" as const, label: "Active" },
    completed: { color: "green" as const, label: "Completed" },
    on_hold: { color: "amber" as const, label: "On Hold" },
  };
  const s = map[status ?? "active"];
  return <StatusBadge color={s.color} label={s.label} />;
}

export function TaskStatusBadge({ status }: { status: TaskStatus | null }) {
  const map = {
    todo: { color: "gray" as const, label: "To Do" },
    in_progress: { color: "blue" as const, label: "In Progress" },
    in_review: { color: "amber" as const, label: "In Review" },
    done: { color: "green" as const, label: "Done" },
  };
  const s = map[status ?? "todo"];
  return <StatusBadge color={s.color} label={s.label} />;
}
