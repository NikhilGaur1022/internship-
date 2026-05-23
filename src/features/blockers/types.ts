import type { Database } from "@/lib/supabase/types";

export type Blocker = Database["public"]["Tables"]["blockers"]["Row"];
export type BlockerType = Database["public"]["Enums"]["blocker_type"];
export type BlockerStatus = Database["public"]["Enums"]["blocker_status"];

export type BlockerScope = "mine" | "team" | "all";

export type BlockerRow = Blocker & {
  raiser: { id: string; full_name: string } | null;
};

export const BLOCKER_TYPES: { value: BlockerType; label: string }[] = [
  { value: "technical", label: "Technical" },
  { value: "access", label: "Access" },
  { value: "dependency", label: "Dependency" },
  { value: "other", label: "Other" },
];

export const BLOCKER_STATUSES: { value: BlockerStatus; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
];
