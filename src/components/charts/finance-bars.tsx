"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { FinanceGroup } from "@/lib/data/finance";
import { compactMoney } from "@/lib/utils";
export function FinanceBars({data}:{data:FinanceGroup[]}){const rows=data.slice(0,12);return <div className="h-[300px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={rows} layout="vertical" margin={{left:16,right:18,top:6,bottom:6}}><CartesianGrid stroke="#E8EDF0" horizontal={false}/><XAxis type="number" tickFormatter={compactMoney} tick={{fontSize:10}} axisLine={false} tickLine={false}/><YAxis dataKey="name" type="category" width={75} tick={{fontSize:10}} axisLine={false} tickLine={false}/><Tooltip formatter={v=>compactMoney(Number(v))} contentStyle={{borderRadius:10,border:"1px solid #D9E2E7"}}/><Bar dataKey="value" fill="#003A5D" radius={[0,5,5,0]} isAnimationActive animationDuration={650}/></BarChart></ResponsiveContainer></div>}
