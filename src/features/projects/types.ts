import type { Database } from "@/lib/supabase/types";

export type Project = Database["public"]["Tables"]["projects"]["Row"];
export type Task = Database["public"]["Tables"]["tasks"]["Row"];
export type TaskComment = Database["public"]["Tables"]["task_comments"]["Row"];
export type ProjectStatus = Database["public"]["Enums"]["project_status"];
export type ProjectPriority = Database["public"]["Enums"]["project_priority"];
export type TaskStatus = Database["public"]["Enums"]["task_status"];
export type TaskPriority = Database["public"]["Enums"]["task_priority"];

export type PersonLite = {
  id: string;
  full_name: string;
  avatar_url: string | null;
};

export type ProjectWithMeta = Project & {
  members: PersonLite[];
  taskTotal: number;
  taskDone: number;
};

export type TaskWithAssignee = Task & {
  assignee: PersonLite | null;
};

export type TaskCommentWithAuthor = TaskComment & {
  author: PersonLite | null;
};

export const TASK_STATUSES: { value: TaskStatus; label: string }[] = [
  { value: "todo", label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "in_review", label: "In Review" },
  { value: "done", label: "Done" },
];

export const PROJECT_STATUSES: { value: ProjectStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "on_hold", label: "On Hold" },
];

export const PRIORITIES: { value: TaskPriority; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];
