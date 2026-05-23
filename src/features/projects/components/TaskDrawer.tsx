"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { updateTask, addTaskComment, fetchTaskComments } from "../actions";
import { TASK_STATUSES } from "../types";
import type { PersonLite, TaskStatus, TaskWithAssignee, TaskCommentWithAuthor } from "../types";

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
}

export function TaskDrawer({
  task,
  members,
  projectId,
  onClose,
}: {
  task: TaskWithAssignee | null;
  members: PersonLite[];
  projectId: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [comments, setComments] = useState<TaskCommentWithAuthor[]>([]);
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    if (task) {
      fetchTaskComments(task.id).then(setComments);
      setBody("");
    }
  }, [task]);

  if (!task) return null;

  async function changeStatus(status: TaskStatus) {
    const res = await updateTask({ id: task!.id, project_id: projectId, status });
    if (!res.ok) return toast.error(res.error ?? "Failed");
    router.refresh();
  }

  async function changeAssignee(value: string | null) {
    const assignee_id = !value || value === "none" ? null : value;
    const res = await updateTask({ id: task!.id, project_id: projectId, assignee_id });
    if (!res.ok) return toast.error(res.error ?? "Failed");
    router.refresh();
  }

  async function postComment() {
    if (body.trim().length < 1) return;
    setPosting(true);
    const res = await addTaskComment({ task_id: task!.id, project_id: projectId, body: body.trim() });
    setPosting(false);
    if (!res.ok) return toast.error(res.error ?? "Failed");
    setBody("");
    setComments(await fetchTaskComments(task!.id));
  }

  return (
    <Sheet open={!!task} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="pr-8">{task.title}</SheetTitle>
        </SheetHeader>
        <div className="space-y-5 px-4 pb-6">
          {task.description && (
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{task.description}</p>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Status</Label>
              <Select value={task.status ?? "todo"} onValueChange={(v) => changeStatus(v as TaskStatus)}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TASK_STATUSES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Assignee</Label>
              <Select value={task.assignee?.id ?? "none"} onValueChange={changeAssignee}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Unassigned</SelectItem>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={m.id}>{m.full_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <Label className="text-xs">Comments</Label>
            {comments.length === 0 && (
              <p className="text-sm text-muted-foreground">No comments yet.</p>
            )}
            {comments.map((c) => (
              <div key={c.id} className="flex gap-2">
                <Avatar className="h-6 w-6 shrink-0">
                  <AvatarFallback className="bg-secondary text-[10px]">
                    {initials(c.author?.full_name ?? "?")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-0.5">
                  <p className="text-xs font-medium">{c.author?.full_name ?? "Unknown"}</p>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{c.body}</p>
                </div>
              </div>
            ))}

            <div className="flex gap-2">
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Add a comment…"
                rows={2}
                maxLength={1000}
              />
              <Button size="icon" onClick={postComment} disabled={posting || !body.trim()}>
                {posting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
