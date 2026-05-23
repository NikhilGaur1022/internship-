import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { PriorityBadge } from "./badges";
import type { TaskWithAssignee } from "../types";

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
}

export function TaskCard({
  task,
  onClick,
}: {
  task: TaskWithAssignee;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-md border border-border bg-card p-3 text-left transition-colors hover:border-primary/40"
    >
      <p className="text-sm font-medium leading-snug">{task.title}</p>
      <div className="mt-2.5 flex items-center justify-between">
        <PriorityBadge priority={task.priority} />
        {task.assignee && (
          <Avatar className="h-5 w-5">
            <AvatarFallback className="bg-secondary text-[9px]">
              {initials(task.assignee.full_name)}
            </AvatarFallback>
          </Avatar>
        )}
      </div>
    </button>
  );
}
