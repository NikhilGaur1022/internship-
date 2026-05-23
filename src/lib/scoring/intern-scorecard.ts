import type { Grade } from "./compute-score";

// Raw, un-normalized inputs gathered from the DB for one intern over a period.
export type ScorecardInput = {
  submitted_updates: number;
  expected_updates: number;
  on_time_updates: number;
  review_points: number[]; // each 0–10
  milestones_total: number;
  milestones_completed: number;
  blockers_raised: number;
  blockers_resolved: number;
  peer_ratings: number[]; // each 1–5 (technical & collaboration flattened)
};

export type ScorecardFactor = {
  key: keyof typeof WEIGHTS;
  label: string;
  normalized: number; // 0–1
  weight: number; // 0–1
  contribution: number; // normalized * weight * 100
};

export type ScorecardResult = {
  score: number; // 0–100
  grade: Grade;
  factors: ScorecardFactor[];
};

export const WEIGHTS = {
  submission_consistency: 0.25,
  avg_points: 0.3,
  completion_rate: 0.15,
  on_time: 0.1,
  blocker_resolution: 0.1,
  peer_avg: 0.1,
} as const;

const LABELS: Record<keyof typeof WEIGHTS, string> = {
  submission_consistency: "Submission consistency",
  avg_points: "Avg review points",
  completion_rate: "Milestone completion",
  on_time: "On-time rate",
  blocker_resolution: "Blocker resolution",
  peer_avg: "Peer rating",
};

function clamp01(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

function gradeFor(score: number): Grade {
  if (score >= 85) return "A";
  if (score >= 70) return "B";
  if (score >= 55) return "C";
  return "D";
}

export function computeScorecard(input: ScorecardInput): ScorecardResult {
  const avgPoints = input.review_points.length
    ? input.review_points.reduce((s, p) => s + p, 0) / input.review_points.length
    : 0;
  const avgPeer = input.peer_ratings.length
    ? input.peer_ratings.reduce((s, p) => s + p, 0) / input.peer_ratings.length
    : 0;

  const normalized: Record<keyof typeof WEIGHTS, number> = {
    submission_consistency: clamp01(input.expected_updates ? input.submitted_updates / input.expected_updates : 0),
    avg_points: clamp01(avgPoints / 10),
    // no milestones defined → treat as full (don't penalize)
    completion_rate: clamp01(input.milestones_total ? input.milestones_completed / input.milestones_total : 1),
    on_time: clamp01(input.submitted_updates ? input.on_time_updates / input.submitted_updates : 0),
    // no blockers raised → full credit
    blocker_resolution: clamp01(input.blockers_raised ? input.blockers_resolved / input.blockers_raised : 1),
    // no peer reviews yet → neutral 0 (excluded effectively by low contribution)
    peer_avg: clamp01(avgPeer / 5),
  };

  const factors: ScorecardFactor[] = (Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).map((key) => {
    const weight = WEIGHTS[key];
    const norm = normalized[key];
    return {
      key,
      label: LABELS[key],
      normalized: norm,
      weight,
      contribution: Math.round(norm * weight * 100),
    };
  });

  const score = Math.round(factors.reduce((s, f) => s + f.normalized * f.weight, 0) * 100);

  return { score, grade: gradeFor(score), factors };
}
