"use client";

import { useState } from "react";
import { TaskCard } from "./TaskCard";
import { TaskDrawer } from "./TaskDrawer";
import { TASK_STATUSES } from "../types";
import type { PersonLite, TaskStatus, TaskWithAssignee } from "../types";

export function KanbanBoard({
  tasks,
  members,
  projectId,
}: {
  tasks: TaskWithAssignee[];
  members: PersonLite[];
  projectId: string;
}) {
  const [selected, setSelected] = useState<TaskWithAssignee | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {TASK_STATUSES.map((col) => {
          const colTasks = tasks.filter((t) => (t.status ?? "todo") === col.value);
          return (
            <div key={col.value} className="flex flex-col rounded-lg border border-border bg-card/50">
              <div className="flex items-center justify-between border-b border-border px-3 py-2">
                <span className="text-sm font-medium">{col.label}</span>
                <span className="text-xs text-muted-foreground">{colTasks.length}</span>
              </div>
              <div className="flex flex-1 flex-col gap-2 p-2 min-h-24">
                {colTasks.map((t) => (
                  <TaskCard key={t.id} task={t} onClick={() => setSelected(t)} />
                ))}
                {colTasks.length === 0 && (
                  <p className="px-1 py-3 text-center text-xs text-muted-foreground">No tasks</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <TaskDrawer
        task={selected}
        members={members}
        projectId={projectId}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
