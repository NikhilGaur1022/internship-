export type ScoreInput = {
  // one entry per submitted daily update in the period
  updates: { for_date: string; submitted_at: string | null }[];
  // one entry per review the intern received in the period
  reviews: { points: number }[];
  // number of expected working days in the period (denominator for submission rate)
  expectedSubmissions: number;
};

export type Grade = "A" | "B" | "C" | "D";

export type ScoreResult = {
  weekly_points: number; // total review points in period
  avg_score: number; // avg points scaled to 0–100
  submission_rate: number; // 0–100
  on_time_rate: number; // 0–100
  overall: number; // composite 0–100
  grade: Grade;
};

function gradeFor(score: number): Grade {
  if (score >= 85) return "A";
  if (score >= 70) return "B";
  if (score >= 55) return "C";
  return "D";
}

export function computeScore(input: ScoreInput): ScoreResult {
  const { updates, reviews, expectedSubmissions } = input;

  const weekly_points = reviews.reduce((sum, r) => sum + r.points, 0);

  const avg_score = reviews.length
    ? Math.round((weekly_points / reviews.length) * 10)
    : 0;

  const submission_rate = expectedSubmissions
    ? Math.min(100, Math.round((updates.length / expectedSubmissions) * 100))
    : 0;

  const onTime = updates.filter(
    (u) => u.submitted_at && u.submitted_at.slice(0, 10) <= u.for_date
  ).length;
  const on_time_rate = updates.length
    ? Math.round((onTime / updates.length) * 100)
    : 0;

  const overall = Math.round(
    0.5 * avg_score + 0.3 * submission_rate + 0.2 * on_time_rate
  );

  return {
    weekly_points,
    avg_score,
    submission_rate,
    on_time_rate,
    overall,
    grade: gradeFor(overall),
  };
}
