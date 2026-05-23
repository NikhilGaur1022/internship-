"use client";

import {
  Radar,
  RadarChart as ReRadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";
import type { SkillAxis } from "@/features/interns/queries";

export function RadarChart({ axes }: { axes: SkillAxis[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ReRadarChart data={axes} outerRadius="70%">
          <PolarGrid stroke="#1f1f1f" />
          <PolarAngleAxis dataKey="axis" tick={{ fill: "#6b6b6b", fontSize: 11 }} />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          <Radar dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.4} />
        </ReRadarChart>
      </ResponsiveContainer>
    </div>
  );
}
