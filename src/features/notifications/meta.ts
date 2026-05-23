export type NotificationKindMeta = { title: string; fallbackHref: string };

const KIND_META: Record<string, NotificationKindMeta> = {
  review_submitted: { title: "Update reviewed", fallbackHref: "/performance" },
  update_reviewed: { title: "Update reviewed", fallbackHref: "/performance" },
  blocker_raised: { title: "New blocker", fallbackHref: "/blockers" },
  blocker_resolved: { title: "Blocker resolved", fallbackHref: "/blockers" },
  peer_review_requested: { title: "Peer review requested", fallbackHref: "/performance" },
  checkin_due: { title: "Check-in due", fallbackHref: "/checkins" },
  hire_recommendation: { title: "Hire recommendation requested", fallbackHref: "/dashboard" },
  milestone_completed: { title: "Milestone completed", fallbackHref: "/cohorts" },
};

function humanize(kind: string): string {
  return kind.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function titleFor(kind: string): string {
  return KIND_META[kind]?.title ?? humanize(kind);
}

export function messageFor(payload: Record<string, unknown> | null): string | null {
  if (!payload) return null;
  const msg = payload.message ?? payload.text ?? payload.body;
  return typeof msg === "string" ? msg : null;
}

export function hrefFor(kind: string, payload: Record<string, unknown> | null): string {
  if (payload && typeof payload.href === "string") return payload.href;
  if (payload && typeof payload.update_id === "string") return `/reviews/${payload.update_id}`;
  if (payload && typeof payload.blocker_id === "string") return "/blockers";
  return KIND_META[kind]?.fallbackHref ?? "/dashboard";
}
