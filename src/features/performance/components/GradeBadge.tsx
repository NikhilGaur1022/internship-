import { cn } from "@/lib/utils";
import type { Grade } from "@/lib/scoring/compute-score";

export function GradeBadge({ grade }: { grade: Grade }) {
  const color = {
    A: "bg-success/15 text-success",
    B: "bg-primary/15 text-primary",
    C: "bg-warning/15 text-warning",
    D: "bg-danger/15 text-danger",
  }[grade];
  return (
    <span className={cn("inline-flex h-8 w-8 items-center justify-center rounded-md text-lg font-bold", color)}>
      {grade}
    </span>
  );
}
