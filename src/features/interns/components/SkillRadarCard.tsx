import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Radar as RadarIcon } from "lucide-react";
import { RadarChart } from "@/features/performance/components/RadarChart";
import type { SkillRadar } from "../queries";

export function SkillRadarCard({ radar }: { radar: SkillRadar }) {
  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base">Skill profile</CardTitle>
        {radar.percentile !== null && (
          <span className="rounded-full bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary">
            {radar.percentile}th percentile in cohort
          </span>
        )}
      </CardHeader>
      <CardContent>
        {radar.has_data ? (
          <RadarChart axes={radar.axes} />
        ) : (
          <EmptyState icon={RadarIcon} title="Not enough data yet" description="Check-ins and reviews build this profile." />
        )}
      </CardContent>
    </Card>
  );
}
