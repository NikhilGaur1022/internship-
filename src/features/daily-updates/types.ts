import type { Database } from "@/lib/supabase/types";

export type DailyUpdate = Database["public"]["Tables"]["daily_updates"]["Row"];
export type UpdateLink = Database["public"]["Tables"]["update_links"]["Row"];
export type UpdateAttachment = Database["public"]["Tables"]["update_attachments"]["Row"];
export type Review = Database["public"]["Tables"]["reviews"]["Row"];
export type UpdateStatus = Database["public"]["Enums"]["update_status"];

export type AssignedTask = {
  id: string;
  title: string;
  project_id: string | null;
};

export type UpdateWithDetails = DailyUpdate & {
  update_links: UpdateLink[];
  update_attachments: UpdateAttachment[];
  reviews: Review | null;
  task: { id: string; title: string } | null;
};

export type LinkInput = { url: string; label?: string };
export type AttachmentInput = {
  storage_path: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
};
