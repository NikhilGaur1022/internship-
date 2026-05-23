import Link from "next/link";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CohortTile, Trend } from "../queries";

const TREND_STYLE: Record<Trend, { ring: string; icon: typeof TrendingUp; color: string; label: string }> = {
  up: { ring: "border-success/40 hover:border-success", icon: TrendingUp, color: "text-success", label: "Improving" },
  flat: { ring: "border-warning/40 hover:border-warning", icon: Minus, color: "text-warning", label: "Steady" },
  down: { ring: "border-danger/40 hover:border-danger", icon: TrendingDown, color: "text-danger", label: "Declining" },
};

function Tile({ tile }: { tile: CohortTile }) {
  const s = TREND_STYLE[tile.trend];
  const Icon = s.icon;
  const initials = tile.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Link
      href={`/performance/${tile.intern_id}`}
      className={cn(
        "flex flex-col items-center gap-2 rounded-lg border bg-card p-4 text-center transition-colors",
        s.ring,
      )}
    >
      <Avatar className="h-12 w-12">
        {tile.avatar_url && <AvatarImage src={tile.avatar_url} alt={tile.name} />}
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <p className="line-clamp-1 text-sm font-medium">{tile.name}</p>
      <span className={cn("inline-flex items-center gap-1 text-xs font-medium", s.color)}>
        <Icon className="h-3.5 w-3.5" /> {s.label}
      </span>
      <span className="text-xs tabular-nums text-muted-foreground">{tile.recent_avg}/10 avg</span>
    </Link>
  );
}

export function CohortGrid({ tiles }: { tiles: CohortTile[] }) {
  if (tiles.length === 0) {
    return <EmptyState icon={Users} title="No interns in this cohort" />;
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {tiles.map((t) => (
        <Tile key={t.intern_id} tile={t} />
      ))}
    </div>
  );
}
