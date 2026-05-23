import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  ProjectStatus,
  ProjectWithMeta,
  TaskWithAssignee,
  TaskCommentWithAuthor,
  PersonLite,
  Project,
} from "./types";

export async function listProjects(filter?: {
  status?: ProjectStatus;
  search?: string;
}): Promise<ProjectWithMeta[]> {
  const supabase = await createServerSupabaseClient();
  let q = supabase
    .from("projects")
    .select(
      "*, project_members(user_id, profiles(id, full_name, avatar_url)), tasks(id, status)"
    )
    .order("created_at", { ascending: false });

  if (filter?.status) q = q.eq("status", filter.status);
  if (filter?.search) q = q.ilike("name", `%${filter.search}%`);

  const { data, error } = await q;
  if (error) throw error;

  return (data ?? []).map((p) => {
    const tasks = (p.tasks ?? []) as { id: string; status: string | null }[];
    const members = (p.project_members ?? [])
      .map((m): PersonLite | null =>
        m.profiles
          ? {
              id: m.profiles.id,
              full_name: m.profiles.full_name,
              avatar_url: m.profiles.avatar_url,
            }
          : null
      )
      .filter((x): x is PersonLite => x !== null);

    const { project_members: _pm, tasks: _t, ...project } = p;
    return {
      ...(project as Project),
      members,
      taskTotal: tasks.length,
      taskDone: tasks.filter((t) => t.status === "done").length,
    };
  });
}

export async function getProject(id: string): Promise<ProjectWithMeta | null> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("projects")
    .select(
      "*, project_members(user_id, profiles(id, full_name, avatar_url)), tasks(id, status)"
    )
    .eq("id", id)
    .single();

  if (error) return null;

  const tasks = (data.tasks ?? []) as { id: string; status: string | null }[];
  const members = (data.project_members ?? [])
    .map((m): PersonLite | null =>
      m.profiles
        ? { id: m.profiles.id, full_name: m.profiles.full_name, avatar_url: m.profiles.avatar_url }
        : null
    )
    .filter((x): x is PersonLite => x !== null);

  const { project_members: _pm, tasks: _t, ...project } = data;
  return {
    ...(project as Project),
    members,
    taskTotal: tasks.length,
    taskDone: tasks.filter((t) => t.status === "done").length,
  };
}

export async function listProjectTasks(projectId: string): Promise<TaskWithAssignee[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("*, assignee:profiles!tasks_assignee_id_fkey(id, full_name, avatar_url)")
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((t) => {
    const { assignee, ...task } = t;
    return { ...task, assignee: assignee ?? null } as TaskWithAssignee;
  });
}

export async function listTaskComments(taskId: string): Promise<TaskCommentWithAuthor[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("task_comments")
    .select("*, author:profiles!task_comments_author_id_fkey(id, full_name, avatar_url)")
    .eq("task_id", taskId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((c) => {
    const { author, ...comment } = c;
    return { ...comment, author: author ?? null } as TaskCommentWithAuthor;
  });
}

export async function listAssignableUsers(): Promise<PersonLite[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, avatar_url")
    .order("full_name", { ascending: true });
  if (error) throw error;
  return data ?? [];
}
