import type { Database } from "@/lib/supabase/types";

export type UpdateStatus = Database["public"]["Enums"]["update_status"];
export type Review = Database["public"]["Tables"]["reviews"]["Row"];

export type ReviewScope = "all" | "pending" | "done";

export type ReviewQueueRow = {
  id: string;
  for_date: string | null;
  status: UpdateStatus | null;
  work_done: string;
  intern: { id: string; full_name: string } | null;
  reviewed: boolean;
};

export type UpdateForReview = {
  id: string;
  intern_id: string | null;
  work_done: string;
  next_day_plan: string | null;
  hours_spent: number | null;
  has_blocker: boolean | null;
  for_date: string | null;
  status: UpdateStatus | null;
  intern: { id: string; full_name: string } | null;
  task: { id: string; title: string } | null;
  update_links: { id: string; url: string; label: string | null }[];
  update_attachments: { id: string; file_name: string }[];
  review: Review | null;
};
