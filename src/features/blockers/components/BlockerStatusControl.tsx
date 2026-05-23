"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateBlockerStatus } from "../actions";
import { BLOCKER_STATUSES } from "../types";
import type { BlockerStatus } from "../types";

export function BlockerStatusControl({
  id,
  status,
}: {
  id: string;
  status: BlockerStatus | null;
}) {
  const router = useRouter();

  async function change(v: string | null) {
    if (!v) return;
    const res = await updateBlockerStatus(id, v as BlockerStatus);
    if (!res.ok) return toast.error(res.error ?? "Failed");
    router.refresh();
  }

  return (
    <Select value={status ?? "open"} onValueChange={change}>
      <SelectTrigger size="sm" className="w-36"><SelectValue /></SelectTrigger>
      <SelectContent>
        {BLOCKER_STATUSES.map((s) => (
          <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
