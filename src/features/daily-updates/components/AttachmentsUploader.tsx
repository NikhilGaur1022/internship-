"use client";

import { useRef, useState } from "react";
import { Paperclip, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { AttachmentInput } from "../types";

export function AttachmentsUploader({
  attachments,
  onChange,
}: {
  attachments: AttachmentInput[];
  onChange: (a: AttachmentInput[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    if (attachments.length + files.length > 5) {
      toast.error("Max 5 attachments");
      return;
    }
    setUploading(true);
    const next = [...attachments];
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Upload failed");
        continue;
      }
      next.push(json as AttachmentInput);
    }
    onChange(next);
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*,application/pdf"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => inputRef.current?.click()}
        disabled={uploading || attachments.length >= 5}
      >
        {uploading ? (
          <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
        ) : (
          <Paperclip className="mr-1.5 h-4 w-4" />
        )}
        Attach files
      </Button>
      {attachments.length > 0 && (
        <ul className="space-y-1">
          {attachments.map((a, i) => (
            <li
              key={i}
              className="flex items-center justify-between rounded-md border border-border px-2.5 py-1.5 text-sm"
            >
              <span className="truncate">{a.file_name}</span>
              <button
                type="button"
                onClick={() => onChange(attachments.filter((_, idx) => idx !== i))}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
