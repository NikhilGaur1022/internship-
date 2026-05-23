import "server-only";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";

export type PeerReviewRow = {
  id: string;
  is_self: boolean;
  technical_rating: number | null;
  collaboration_rating: number | null;
  comments: string | null;
  created_at: string | null;
  reviewer_label: string; // "Self", "Peer", or reviewer name (privileged viewers)
};

export type PeerOption = { id: string; name: string };

/**
 * Reviews ABOUT a subject. Reviewer identity is hidden unless canSeeReviewer
 * (manager/director). Self reviews are always labeled "Self".
 */
export async function listPeerReviewsForSubject(
  subjectId: string,
  canSeeReviewer: boolean,
): Promise<PeerReviewRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("peer_reviews")
    .select(
      "id, is_self, technical_rating, collaboration_rating, comments, created_at, reviewer_id, profiles!peer_reviews_reviewer_id_fkey(full_name)",
    )
    .eq("subject_id", subjectId)
    .order("created_at", { ascending: false });

  type Row = {
    id: string;
    is_self: boolean | null;
    technical_rating: number | null;
    collaboration_rating: number | null;
    comments: string | null;
    created_at: string | null;
    profiles: { full_name: string } | null;
  };

  return ((data ?? []) as unknown as Row[]).map((r) => {
    const isSelf = !!r.is_self;
    const reviewer_label = isSelf ? "Self" : canSeeReviewer ? r.profiles?.full_name ?? "Unknown" : "Peer (anonymous)";
    return {
      id: r.id,
      is_self: isSelf,
      technical_rating: r.technical_rating,
      collaboration_rating: r.collaboration_rating,
      comments: r.comments,
      created_at: r.created_at,
      reviewer_label,
    };
  });
}

/** Cohort peers of the current user (excluding self) for the feedback picker. */
export async function getCohortPeers(): Promise<PeerOption[]> {
  const supabase = await createServerSupabaseClient();
  const user = await getSession();
  if (!user) return [];

  const { data: membership } = await supabase
    .from("cohort_members")
    .select("cohort_id")
    .eq("intern_id", user.id)
    .maybeSingle();
  if (!membership?.cohort_id) return [];

  const { data } = await supabase
    .from("cohort_members")
    .select("intern_id, profiles!cohort_members_intern_id_fkey(full_name)")
    .eq("cohort_id", membership.cohort_id)
    .neq("intern_id", user.id);

  type Row = { intern_id: string | null; profiles: { full_name: string } | null };
  return ((data ?? []) as unknown as Row[])
    .filter((r) => r.intern_id)
    .map((r) => ({ id: r.intern_id!, name: r.profiles?.full_name ?? "Unknown" }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
