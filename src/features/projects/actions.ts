"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { listTaskComments } from "./queries";
import type { TaskCommentWithAuthor } from "./types";

type Result = { ok: boolean; error?: string; id?: string };

async function uid() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user?.id ?? null;
}

const projectSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(2000).optional(),
  priority: z.enum(["low", "medium", "high"]),
  due_date: z.string().optional(),
  member_ids: z.array(z.string().uuid()).optional(),
});

export async function createProject(input: unknown): Promise<Result> {
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const { due_date } = parsed.data;
  if (due_date && due_date < new Date().toISOString().slice(0, 10)) {
    return { ok: false, error: "Due date cannot be in the past" };
  }

  const userId = await uid();
  if (!userId) return { ok: false, error: "Not authenticated" };

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("projects")
    .insert({
      name: parsed.data.name,
      description: parsed.data.description || null,
      priority: parsed.data.priority,
      due_date: due_date || null,
      created_by: userId,
    })
    .select("id")
    .single();

  if (error) return { ok: false, error: error.message };

  const memberIds = new Set(parsed.data.member_ids ?? []);
  memberIds.add(userId);
  const rows = [...memberIds].map((user_id) => ({ project_id: data.id, user_id }));
  const { error: memErr } = await supabase.from("project_members").insert(rows);
  if (memErr) return { ok: false, error: memErr.message };

  revalidatePath("/projects");
  return { ok: true, id: data.id };
}

const updateProjectSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(2000).nullable().optional(),
  status: z.enum(["active", "completed", "on_hold"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  due_date: z.string().nullable().optional(),
});

export async function updateProject(input: unknown): Promise<Result> {
  const parsed = updateProjectSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const { id, ...fields } = parsed.data;
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("projects").update(fields).eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/projects");
  revalidatePath(`/projects/${id}`);
  return { ok: true };
}

export async function deleteProject(id: string): Promise<Result> {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/projects");
  return { ok: true };
}

export async function addProjectMember(projectId: string, userId: string): Promise<Result> {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("project_members")
    .insert({ project_id: projectId, user_id: userId });
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/projects/${projectId}`);
  return { ok: true };
}

export async function removeProjectMember(projectId: string, userId: string): Promise<Result> {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("project_members")
    .delete()
    .eq("project_id", projectId)
    .eq("user_id", userId);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/projects/${projectId}`);
  return { ok: true };
}

const taskSchema = z.object({
  project_id: z.string().uuid(),
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  priority: z.enum(["low", "medium", "high"]),
  assignee_id: z.string().uuid().nullable().optional(),
  due_date: z.string().optional(),
});

export async function createTask(input: unknown): Promise<Result> {
  const parsed = taskSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const userId = await uid();
  if (!userId) return { ok: false, error: "Not authenticated" };

  const supabase = await createServerSupabaseClient();

  if (parsed.data.assignee_id) {
    const { count } = await supabase
      .from("project_members")
      .select("id", { count: "exact", head: true })
      .eq("project_id", parsed.data.project_id)
      .eq("user_id", parsed.data.assignee_id);
    if (!count) return { ok: false, error: "Assignee must be a project member" };
  }

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      project_id: parsed.data.project_id,
      title: parsed.data.title,
      description: parsed.data.description || null,
      priority: parsed.data.priority,
      assignee_id: parsed.data.assignee_id || null,
      due_date: parsed.data.due_date || null,
      created_by: userId,
    })
    .select("id")
    .single();

  if (error) return { ok: false, error: error.message };
  revalidatePath(`/projects/${parsed.data.project_id}`);
  return { ok: true, id: data.id };
}

const updateTaskSchema = z.object({
  id: z.string().uuid(),
  project_id: z.string().uuid(),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  status: z.enum(["todo", "in_progress", "in_review", "done"]).optional(),
  assignee_id: z.string().uuid().nullable().optional(),
  due_date: z.string().nullable().optional(),
});

export async function updateTask(input: unknown): Promise<Result> {
  const parsed = updateTaskSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const { id, project_id, ...fields } = parsed.data;
  const supabase = await createServerSupabaseClient();

  if (fields.assignee_id) {
    const { count } = await supabase
      .from("project_members")
      .select("id", { count: "exact", head: true })
      .eq("project_id", project_id)
      .eq("user_id", fields.assignee_id);
    if (!count) return { ok: false, error: "Assignee must be a project member" };
  }

  const { error } = await supabase.from("tasks").update(fields).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/projects/${project_id}`);
  return { ok: true };
}

export async function moveTaskStatus(
  taskId: string,
  projectId: string,
  status: "todo" | "in_progress" | "in_review" | "done"
): Promise<Result> {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("tasks").update({ status }).eq("id", taskId);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/projects/${projectId}`);
  return { ok: true };
}

const commentSchema = z.object({
  task_id: z.string().uuid(),
  project_id: z.string().uuid(),
  body: z.string().min(1).max(1000),
});

export async function addTaskComment(input: unknown): Promise<Result> {
  const parsed = commentSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const userId = await uid();
  if (!userId) return { ok: false, error: "Not authenticated" };

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("task_comments").insert({
    task_id: parsed.data.task_id,
    author_id: userId,
    body: parsed.data.body,
  });
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/projects/${parsed.data.project_id}`);
  return { ok: true };
}

export async function fetchTaskComments(taskId: string): Promise<TaskCommentWithAuthor[]> {
  return listTaskComments(taskId);
}
