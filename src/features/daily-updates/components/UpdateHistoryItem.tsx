"use client";

import { useState } from "react";
import { ChevronDown, LinkIcon, Paperclip, Clock } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { UpdateStatusBadge } from "./UpdateStatusBadge";
import type { UpdateWithDetails } from "../types";

export function UpdateHistoryItem({ update }: { update: UpdateWithDetails }) {
  const [open, setOpen] = useState(false);
  const review = update.reviews;
  const dateLabel = update.for_date
    ? format(new Date(update.for_date), "EEE, MMM d")
    : "—";

  return (
    <Card className="border-border bg-card">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-sm font-medium">{dateLabel}</span>
          <UpdateStatusBadge status={update.status} />
        </div>
        <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="space-y-3 border-t border-border px-4 py-3 text-sm">
          {update.task && (
            <p className="text-xs text-muted-foreground">Task: {update.task.title}</p>
          )}
          <div>
            <p className="font-medium text-xs text-muted-foreground mb-1">Work done</p>
            <p className="whitespace-pre-wrap">{update.work_done}</p>
          </div>
          {update.next_day_plan && (
            <div>
              <p className="font-medium text-xs text-muted-foreground mb-1">Tomorrow</p>
              <p className="whitespace-pre-wrap">{update.next_day_plan}</p>
            </div>
          )}
          {update.hours_spent != null && (
            <p className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="h-3.5 w-3.5" /> {update.hours_spent}h
            </p>
          )}
          {update.update_links?.length > 0 && (
            <div className="space-y-1">
              {update.update_links.map((l) => (
                <a
                  key={l.id}
                  href={l.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-primary hover:underline"
                >
                  <LinkIcon className="h-3.5 w-3.5" /> {l.label || l.url}
                </a>
              ))}
            </div>
          )}
          {update.update_attachments?.length > 0 && (
            <div className="space-y-1 text-muted-foreground">
              {update.update_attachments.map((a) => (
                <span key={a.id} className="flex items-center gap-1.5">
                  <Paperclip className="h-3.5 w-3.5" /> {a.file_name}
                </span>
              ))}
            </div>
          )}
          {review && (
            <div className="rounded-md bg-secondary/50 p-2.5">
              <p className="text-xs font-medium text-muted-foreground">
                Review · {review.points}/10 points
              </p>
              <p className="mt-0.5">{review.remarks}</p>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
