"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ChevronDown, ChevronRight } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { InternRisk } from "../queries";

export function NeedsAttentionBanner({ interns }: { interns: InternRisk[] }) {
  const [open, setOpen] = useState(false);
  if (interns.length === 0) return null;

  return (
    <div className="rounded-lg border border-danger/30 bg-danger/10">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3"
      >
        <span className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-danger" />
          <span className="text-sm font-medium">Needs Attention ({interns.length})</span>
        </span>
        {open ? (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
      </button>

      {open && (
        <div className="divide-y divide-border border-t border-danger/20">
          {interns.map((i) => {
            const initials = i.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
            return (
              <Link
                key={i.intern_id}
                href={`/performance/${i.intern_id}`}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-card/50"
              >
                <Avatar className="h-8 w-8">
                  {i.avatar_url && <AvatarImage src={i.avatar_url} alt={i.name} />}
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <span className="min-w-32 text-sm font-medium">{i.name}</span>
                <span className="flex flex-wrap gap-1.5">
                  {i.flags.map((f) => (
                    <span
                      key={f.key}
                      className={cn(
                        "inline-flex items-center rounded-full bg-danger/15 px-2 py-0.5 text-xs text-danger",
                      )}
                      title={f.detail}
                    >
                      {f.label}
                    </span>
                  ))}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
