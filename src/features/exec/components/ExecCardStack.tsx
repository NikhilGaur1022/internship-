"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Check, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Users } from "lucide-react";
import { markExecReviewed } from "../actions";
import type { ExecCard, ExecTag } from "../queries";

const TAG_COLOR: Record<ExecTag, "green" | "amber" | "red"> = {
  Promising: "green",
  Average: "amber",
  "At-Risk": "red",
};

function Kpi({ label, value, suffix }: { label: string; value: number; suffix?: string }) {
  return (
    <div className="rounded-md border border-border p-3 text-center">
      <p className="text-2xl font-semibold tabular-nums">
        {value}
        {suffix && <span className="text-sm text-muted-foreground">{suffix}</span>}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

export function ExecCardStack({ cards: initial }: { cards: ExecCard[] }) {
  const [cards, setCards] = useState(initial);
  const [index, setIndex] = useState(0);
  const [marking, setMarking] = useState(false);

  const total = cards.length;
  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);
  const next = useCallback(() => setIndex((i) => Math.min(total - 1, i + 1)), [total]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next]);

  if (total === 0) {
    return <EmptyState icon={Users} title="No interns to review" />;
  }

  const card = cards[index];
  const initials = card.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  const mark = async () => {
    setMarking(true);
    const res = await markExecReviewed({ intern_id: card.intern_id });
    setMarking(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setCards((cs) => cs.map((c, i) => (i === index ? { ...c, reviewed: true } : c)));
    toast.success("Marked reviewed");
    if (index < total - 1) next();
  };

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-3 flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {index + 1} / {total}
        </span>
        <span className="text-xs">Use ← / → to navigate</span>
      </div>

      <Card className="border-border bg-card">
        <CardContent className="space-y-5 py-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14">
              {card.avatar_url && <AvatarImage src={card.avatar_url} alt={card.name} />}
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-lg font-semibold">{card.name}</h2>
              <p className="text-sm text-muted-foreground">{card.department ?? "—"}</p>
            </div>
            <StatusBadge color={TAG_COLOR[card.tag]} label={card.tag} />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Kpi label="Avg score" value={card.avg_score} suffix="/100" />
            <Kpi label="Submission" value={card.submission_rate} suffix="%" />
            <Kpi label="On-time" value={card.on_time_rate} suffix="%" />
            <Kpi label="Active tasks" value={card.active_tasks} />
            <Kpi label="Open blockers" value={card.open_blockers} />
          </div>

          <div className="flex items-center justify-between gap-3">
            <Button variant="outline" size="sm" render={<Link href={`/performance/${card.intern_id}`} />}>
              <ExternalLink className="mr-2 h-4 w-4" /> Full profile
            </Button>
            {card.reviewed ? (
              <span className="inline-flex items-center gap-1.5 text-sm text-success">
                <Check className="h-4 w-4" /> Reviewed
              </span>
            ) : (
              <Button size="sm" onClick={mark} disabled={marking}>
                <Check className="mr-2 h-4 w-4" /> Mark reviewed
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="mt-4 flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={prev} disabled={index === 0}>
          <ChevronLeft className="mr-1 h-4 w-4" /> Prev
        </Button>
        <Button variant="outline" size="sm" onClick={next} disabled={index === total - 1}>
          Next <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
