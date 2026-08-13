"use client";

import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ManufacturerPerformance } from "@/lib/types";
import { compactMoney } from "@/lib/utils";

type ParetoRow = { name: string; value: number; cumulative: number };

export function ParetoChart({ data }: { data: ManufacturerPerformance[] }) {
  const sorted = [...data].sort((a, b) => b.warrantyValue - a.warrantyValue);
  const total = sorted.reduce((sum, item) => sum + item.warrantyValue, 0) || 1;
  const rows: ParetoRow[] = sorted.map((item, index) => ({
    name: item.manufacturer,
    value: item.warrantyValue,
    cumulative: sorted.slice(0, index + 1).reduce((sum, current) => sum + current.warrantyValue, 0) / total * 100,
  }));

  return <div className="h-[310px]"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={rows} margin={{ top: 10, right: 10, bottom: 12, left: 0 }}><CartesianGrid stroke="#E6ECEF" strokeDasharray="4 4" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 10, fill: "#657985" }} axisLine={false} tickLine={false} /><YAxis yAxisId="left" tickFormatter={compactMoney} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} /><YAxis yAxisId="right" orientation="right" domain={[0, 100]} tickFormatter={value => `${value}%`} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} /><Tooltip formatter={(value, name) => name === "Garantia R$" ? compactMoney(Number(value)) : `${Number(value).toFixed(1)}%`} contentStyle={{ borderRadius: 10, border: "1px solid #D9E2E7" }} /><Bar yAxisId="left" dataKey="value" name="Garantia R$" fill="#075078" radius={[5, 5, 0, 0]} isAnimationActive animationDuration={650} /><Line yAxisId="right" type="monotone" dataKey="cumulative" name="Acumulado" stroke="#CE0E2D" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 6 }} isAnimationActive animationDuration={800} /></ComposedChart></ResponsiveContainer></div>;
}
