import { cn } from "@/lib/utils";

type Color = "green" | "amber" | "red" | "blue" | "gray";

const STYLES: Record<Color, { dot: string; text: string; bg: string }> = {
  green: { dot: "bg-success", text: "text-success", bg: "bg-success/10" },
  amber: { dot: "bg-warning", text: "text-warning", bg: "bg-warning/10" },
  red: { dot: "bg-danger", text: "text-danger", bg: "bg-danger/10" },
  blue: { dot: "bg-primary", text: "text-primary", bg: "bg-primary/10" },
  gray: { dot: "bg-muted-foreground", text: "text-muted-foreground", bg: "bg-secondary" },
};

export function StatusBadge({ color, label }: { color: Color; label: string }) {
  const s = STYLES[color];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium",
        s.bg,
        s.text
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
      {label}
    </span>
  );
}
