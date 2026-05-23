"use client";

import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { LinkInput } from "../types";

export function LinksFieldArray({
  links,
  onChange,
}: {
  links: LinkInput[];
  onChange: (links: LinkInput[]) => void;
}) {
  function update(i: number, patch: Partial<LinkInput>) {
    onChange(links.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  }
  return (
    <div className="space-y-2">
      {links.map((l, i) => (
        <div key={i} className="flex gap-2">
          <Input
            placeholder="https://…"
            value={l.url}
            onChange={(e) => update(i, { url: e.target.value })}
            className="flex-1"
          />
          <Input
            placeholder="Label (optional)"
            value={l.label ?? ""}
            onChange={(e) => update(i, { label: e.target.value })}
            className="w-32"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onChange(links.filter((_, idx) => idx !== i))}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onChange([...links, { url: "" }])}
      >
        <Plus className="mr-1.5 h-4 w-4" /> Add link
      </Button>
    </div>
  );
}
