"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  Cell,
} from "recharts";
import type { WorkloadRow } from "../queries";

const THRESHOLD = 5;

export function WorkloadChart({ data }: { data: WorkloadRow[] }) {
  const chartData = data.map((d) => ({ name: d.name.split(" ")[0], active_tasks: d.active_tasks }));
  const height = Math.max(200, chartData.length * 36 + 40);

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart layout="vertical" data={chartData} margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" horizontal={false} />
          <XAxis type="number" stroke="#6b6b6b" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="name"
            stroke="#6b6b6b"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            width={70}
          />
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
          <ReferenceLine x={THRESHOLD} stroke="#ef4444" strokeDasharray="4 4" />
          <Bar dataKey="active_tasks" name="Active tasks" radius={[0, 3, 3, 0]}>
            {chartData.map((d, i) => (
              <Cell key={i} fill={d.active_tasks > THRESHOLD ? "#ef4444" : "#3b82f6"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
