"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LinksFieldArray } from "./LinksFieldArray";
import { AttachmentsUploader } from "./AttachmentsUploader";
import { submitDailyUpdate } from "../actions";
import type { AssignedTask, AttachmentInput, LinkInput } from "../types";

export function DailyUpdateForm({
  tasks,
  alreadySubmitted,
}: {
  tasks: AssignedTask[];
  alreadySubmitted: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [taskId, setTaskId] = useState("none");
  const [workDone, setWorkDone] = useState("");
  const [plan, setPlan] = useState("");
  const [hours, setHours] = useState("");
  const [hasBlocker, setHasBlocker] = useState(false);
  const [links, setLinks] = useState<LinkInput[]>([]);
  const [attachments, setAttachments] = useState<AttachmentInput[]>([]);

  if (alreadySubmitted) {
    return (
      <Card className="border-border bg-card">
        <CardContent className="flex flex-col items-center py-12 text-center">
          <CheckCircle2 className="mb-3 h-8 w-8 text-success" />
          <p className="font-medium">Already submitted today</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Come back tomorrow to log your next update.
          </p>
        </CardContent>
      </Card>
    );
  }

  async function submit() {
    if (workDone.trim().length < 10) {
      toast.error("Work done must be at least 10 characters");
      return;
    }
    const cleanLinks = links.filter((l) => l.url.trim());
    if (cleanLinks.some((l) => !/^https?:\/\//.test(l.url))) {
      toast.error("Links must start with http(s)://");
      return;
    }
    const hoursNum = hours ? Number(hours) : null;
    if (hoursNum !== null && (hoursNum < 0 || hoursNum > 24)) {
      toast.error("Hours must be between 0 and 24");
      return;
    }

    setLoading(true);
    const res = await submitDailyUpdate({
      task_id: taskId === "none" ? null : taskId,
      work_done: workDone.trim(),
      next_day_plan: plan.trim() || undefined,
      hours_spent: hoursNum,
      has_blocker: hasBlocker,
      links: cleanLinks,
      attachments,
    });
    setLoading(false);
    if (!res.ok) return toast.error(res.error ?? "Failed to submit");
    toast.success("Update submitted");
    router.refresh();
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-lg">Today&apos;s Update</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Related task (optional)</Label>
          <Select value={taskId} onValueChange={(v) => setTaskId(v ?? "none")}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No specific task</SelectItem>
              {tasks.map((t) => (
                <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="work">What did you work on?</Label>
          <Textarea
            id="work"
            value={workDone}
            onChange={(e) => setWorkDone(e.target.value)}
            rows={4}
            placeholder="Describe your work (min 10 chars)…"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="plan">Plan for tomorrow</Label>
          <Textarea id="plan" value={plan} onChange={(e) => setPlan(e.target.value)} rows={2} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="hours">Hours spent</Label>
          <Input
            id="hours"
            type="number"
            min={0}
            max={24}
            step={0.5}
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            className="w-32"
          />
        </div>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <Checkbox checked={hasBlocker} onCheckedChange={(c) => setHasBlocker(c === true)} />
          I have a blocker
        </label>
        <div className="space-y-2">
          <Label>Links</Label>
          <LinksFieldArray links={links} onChange={setLinks} />
        </div>
        <div className="space-y-2">
          <Label>Attachments</Label>
          <AttachmentsUploader attachments={attachments} onChange={setAttachments} />
        </div>
        <Button onClick={submit} disabled={loading} className="w-full">
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Submit update
        </Button>
      </CardContent>
    </Card>
  );
}
