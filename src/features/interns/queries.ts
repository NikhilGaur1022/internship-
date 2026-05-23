import "server-only";

import { subDays, differenceInCalendarWeeks } from "date-fns";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { computeScorecard } from "@/lib/scoring/intern-scorecard";
import type { ScorecardResult } from "@/lib/scoring/intern-scorecard";

export type Trend = "up" | "down" | "flat";

export type ReviewHighlight = {
  id: string;
  points: number;
  remarks: string;
  created_at: string | null;
};

export type InternProfileSnapshot = {
  intern: { id: string; full_name: string; avatar_url: string | null; department: string | null };
  mentor_name: string | null;
  week: number | null;
  total_weeks: number | null;
  scorecard: ScorecardResult;
  trend: Trend;
  wins: ReviewHighlight[];
  concern: { needs_revision_count: number; lowest: ReviewHighlight | null };
};

const PERIOD_DAYS = 56; // 8 weeks
const EXPECTED_PER_WEEK = 5;

type ReviewJoin = {
  id: string;
  points: number | null;
  decision: string;
  remarks: string;
  created_at: string | null;
  daily_updates: { intern_id: string; for_date: string } | null;
};

export async function getInternProfileSnapshot(internId: string): Promise<InternProfileSnapshot> {
  const supabase = await createServerSupabaseClient();
  const since = subDays(new Date(), PERIOD_DAYS).toISOString().slice(0, 10);

  const [internRes, membershipRes, reviewsRes, updatesRes, blockersRes, peerRes] = await Promise.all([
    supabase.from("profiles").select("id, full_name, avatar_url, department").eq("id", internId).maybeSingle(),
    supabase
      .from("cohort_members")
      .select("mentor_id, start_date, end_date, cohort_id, cohorts(program_length_weeks)")
      .eq("intern_id", internId)
      .maybeSingle(),
    supabase
      .from("reviews")
      .select("id, points, decision, remarks, created_at, daily_updates!inner(intern_id, for_date)")
      .eq("daily_updates.intern_id", internId)
      .gte("daily_updates.for_date", since),
    supabase
      .from("daily_updates")
      .select("for_date, submitted_at")
      .eq("intern_id", internId)
      .gte("for_date", since),
    supabase.from("blockers").select("resolved_at").eq("raised_by", internId).gte("created_at", since),
    supabase.from("peer_reviews").select("technical_rating, collaboration_rating").eq("subject_id", internId),
  ]);

  const intern = internRes.data ?? {
    id: internId,
    full_name: "Unknown",
    avatar_url: null,
    department: null,
  };

  // mentor name
  let mentor_name: string | null = null;
  const membership = membershipRes.data;
  if (membership?.mentor_id) {
    const { data: mentor } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", membership.mentor_id)
      .maybeSingle();
    mentor_name = mentor?.full_name ?? null;
  }

  // week N / M
  let week: number | null = null;
  let total_weeks: number | null = null;
  if (membership?.start_date) {
    week = Math.max(1, differenceInCalendarWeeks(new Date(), new Date(membership.start_date)) + 1);
    const cohort = membership.cohorts as { program_length_weeks: number | null } | null;
    total_weeks =
      cohort?.program_length_weeks ??
      (membership.end_date
        ? differenceInCalendarWeeks(new Date(membership.end_date), new Date(membership.start_date))
        : null);
    if (total_weeks) week = Math.min(week, total_weeks);
  }

  const reviews = (reviewsRes.data ?? []) as unknown as ReviewJoin[];
  const updates = updatesRes.data ?? [];
  const blockers = blockersRes.data ?? [];
  const peers = peerRes.data ?? [];

  // scorecard
  const peer_ratings: number[] = [];
  for (const p of peers) {
    if (p.technical_rating != null) peer_ratings.push(p.technical_rating);
    if (p.collaboration_rating != null) peer_ratings.push(p.collaboration_rating);
  }
  const scorecard = computeScorecard({
    submitted_updates: updates.length,
    expected_updates: Math.round((PERIOD_DAYS / 7) * EXPECTED_PER_WEEK),
    on_time_updates: updates.filter(
      (u) => u.submitted_at && u.for_date && u.submitted_at.slice(0, 10) <= u.for_date,
    ).length,
    review_points: reviews.map((r) => r.points ?? 0),
    milestones_total: 0,
    milestones_completed: 0,
    blockers_raised: blockers.length,
    blockers_resolved: blockers.filter((b) => b.resolved_at != null).length,
    peer_ratings,
  });

  // trend: recent half vs older half by created_at midpoint
  const dated = reviews
    .filter((r) => r.created_at)
    .sort((a, b) => (a.created_at! < b.created_at! ? -1 : 1));
  let trend: Trend = "flat";
  if (dated.length >= 2) {
    const mid = Math.floor(dated.length / 2);
    const olderAvg = avg(dated.slice(0, mid).map((r) => r.points ?? 0));
    const recentAvg = avg(dated.slice(mid).map((r) => r.points ?? 0));
    if (recentAvg > olderAvg + 0.5) trend = "up";
    else if (recentAvg < olderAvg - 0.5) trend = "down";
  }

  // wins: top 3 by points
  const wins: ReviewHighlight[] = [...reviews]
    .sort((a, b) => (b.points ?? 0) - (a.points ?? 0))
    .slice(0, 3)
    .map((r) => ({ id: r.id, points: r.points ?? 0, remarks: r.remarks, created_at: r.created_at }));

  // concern
  const needs_revision_count = reviews.filter((r) => r.decision === "needs_revision").length;
  const lowestSorted = [...reviews].sort((a, b) => (a.points ?? 0) - (b.points ?? 0));
  const low = lowestSorted[0];
  const lowest: ReviewHighlight | null = low
    ? { id: low.id, points: low.points ?? 0, remarks: low.remarks, created_at: low.created_at }
    : null;

  return {
    intern,
    mentor_name,
    week,
    total_weeks,
    scorecard,
    trend,
    wins,
    concern: { needs_revision_count, lowest },
  };
}

function avg(arr: number[]): number {
  return arr.length ? arr.reduce((s, n) => s + n, 0) / arr.length : 0;
}

export type SkillAxis = { axis: string; value: number }; // value 0–100

export type SkillRadar = {
  axes: SkillAxis[];
  percentile: number | null; // in cohort, by avg review points
  has_data: boolean;
};

type CheckinAgg = {
  technical_rating: number | null;
  communication_rating: number | null;
  ownership_rating: number | null;
  learning_velocity_rating: number | null;
};

export async function getSkillRadar(internId: string): Promise<SkillRadar> {
  const supabase = await createServerSupabaseClient();

  const [checkinsRes, reviewsRes, membershipRes] = await Promise.all([
    supabase
      .from("weekly_checkins")
      .select("technical_rating, communication_rating, ownership_rating, learning_velocity_rating")
      .eq("intern_id", internId),
    supabase.from("reviews").select("points, daily_updates!inner(intern_id)").eq("daily_updates.intern_id", internId),
    supabase.from("cohort_members").select("cohort_id").eq("intern_id", internId).maybeSingle(),
  ]);

  const checkins = (checkinsRes.data ?? []) as CheckinAgg[];
  const reviews = (reviewsRes.data ?? []) as unknown as { points: number | null }[];

  const fromRating = (vals: (number | null)[]) => Math.round((avg(vals.filter((v): v is number => v != null)) / 5) * 100);
  const myPoints = reviews.map((r) => r.points ?? 0);
  const quality = Math.round((avg(myPoints) / 10) * 100);

  const axes: SkillAxis[] = [
    { axis: "Technical", value: fromRating(checkins.map((c) => c.technical_rating)) },
    { axis: "Communication", value: fromRating(checkins.map((c) => c.communication_rating)) },
    { axis: "Ownership", value: fromRating(checkins.map((c) => c.ownership_rating)) },
    { axis: "Quality", value: quality },
    { axis: "Speed", value: fromRating(checkins.map((c) => c.learning_velocity_rating)) },
  ];

  const has_data = checkins.length > 0 || reviews.length > 0;

  // percentile within cohort by avg review points
  let percentile: number | null = null;
  const cohortId = membershipRes.data?.cohort_id;
  if (cohortId) {
    const { data: peers } = await supabase
      .from("cohort_members")
      .select("intern_id")
      .eq("cohort_id", cohortId);
    const peerIds = (peers ?? []).map((p) => p.intern_id).filter((id): id is string => !!id);
    if (peerIds.length > 1) {
      const { data: peerReviews } = await supabase
        .from("reviews")
        .select("points, daily_updates!inner(intern_id)")
        .in("daily_updates.intern_id", peerIds);
      const byIntern = new Map<string, number[]>();
      for (const r of (peerReviews ?? []) as unknown as { points: number | null; daily_updates: { intern_id: string } | null }[]) {
        const id = r.daily_updates?.intern_id;
        if (!id) continue;
        const a = byIntern.get(id) ?? [];
        a.push(r.points ?? 0);
        byIntern.set(id, a);
      }
      const myAvg = avg(myPoints);
      const peerAvgs = peerIds.map((id) => avg(byIntern.get(id) ?? []));
      const below = peerAvgs.filter((p) => p < myAvg).length;
      percentile = Math.round((below / peerIds.length) * 100);
    }
  }

  return { axes, percentile, has_data };
}
