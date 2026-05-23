"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import type { TeamComparisonRow } from "../queries";

export function TeamComparisonChart({ data }: { data: TeamComparisonRow[] }) {
  const chartData = data.map((d) => ({
    name: d.name.split(" ")[0],
    points: d.points,
    avg_score: d.avg_score,
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false} />
          <XAxis dataKey="name" stroke="#6b6b6b" fontSize={11} tickLine={false} axisLine={false} />
          <YAxis stroke="#6b6b6b" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip
            cursor={{ fill: "#1a1a1a" }}
            contentStyle={{
              background: "#111111",
              border: "1px solid #1f1f1f",
              borderRadius: 8,
              fontSize: 12,
            }}
            labelStyle={{ color: "#e5e5e5" }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="points" name="Points" fill="#3b82f6" radius={[3, 3, 0, 0]} />
          <Bar dataKey="avg_score" name="Avg score" fill="#22c55e" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
