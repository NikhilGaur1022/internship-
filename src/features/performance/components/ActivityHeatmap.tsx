import { format } from "date-fns";
import { cn } from "@/lib/utils";

function shade(count: number) {
  if (count === 0) return "bg-secondary";
  if (count <= 1) return "bg-success/30";
  if (count <= 3) return "bg-success/50";
  if (count <= 5) return "bg-success/70";
  return "bg-success";
}

export function ActivityHeatmap({ data }: { data: { date: string; count: number }[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {data.map((d) => (
        <div
          key={d.date}
          title={`${format(new Date(d.date), "MMM d")}: ${d.count} events`}
          className={cn("h-4 w-4 rounded-sm", shade(d.count))}
        />
      ))}
    </div>
  );
}
