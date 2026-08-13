"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowDownToLine, ArrowUpFromLine, Boxes, History, Target, Trophy } from "lucide-react";
import { ProductivityChart } from "@/components/charts/productivity-chart";
import { KpiCard } from "@/components/kpi-card";
import type { ProductivityRow } from "@/lib/types";
import { brInt, compactMoney, pct } from "@/lib/utils";

const tabs = ["Análise Geral", "Entrada • Saída • Estoque", "Metas", "Gamificação", "Histórico Mensal"] as const;
type BranchPerformance = { branch: string; production: number; target: number; achievement: number };

export function ProductivityDashboard({ data }: { data: ProductivityRow[] }) {
  const [tab, setTab] = useState<(typeof tabs)[number]>(tabs[0]);
  const { totals, ranked, branchesImproving, branchesRegressing, bestBranch } = useMemo(() => {
    const totals = {
      entries: data.reduce((sum, row) => sum + row.entriesQty, 0),
      exits: data.reduce((sum, row) => sum + row.exitsQty, 0),
      stock: data.at(-1)?.stockQty || 0,
      entryValue: data.reduce((sum, row) => sum + row.entriesValue, 0),
      exitValue: data.reduce((sum, row) => sum + row.exitsValue, 0),
    };
    const latestByBranch = new Map<string, { current: ProductivityRow; previous?: ProductivityRow }>();
    for (const row of data) {
      const existing = latestByBranch.get(row.branch);
      latestByBranch.set(row.branch, { current: row, previous: existing?.current });
    }
    const branches = [...latestByBranch.entries()].map(([branch, snapshot]): BranchPerformance & { stockDelta: number } => ({
      branch,
      production: snapshot.current.productionQty,
      target: snapshot.current.targetQty,
      achievement: snapshot.current.targetQty > 0 ? snapshot.current.productionQty / snapshot.current.targetQty * 100 : 0,
      stockDelta: snapshot.previous ? snapshot.current.stockQty - snapshot.previous.stockQty : 0,
    }));
    const ranked = branches.map(branch => ({ branch: branch.branch, production: branch.production, target: branch.target, achievement: branch.achievement })).sort((a, b) => b.achievement - a.achievement);
    return {
      totals,
      ranked,
      branchesImproving: branches.filter(branch => branch.stockDelta < 0).length,
      branchesRegressing: branches.filter(branch => branch.stockDelta > 0).length,
      bestBranch: ranked[0],
    };
  }, [data]);

  return <><div className="mb-4 flex flex-wrap gap-2">{tabs.map(item => <button key={item} onClick={() => setTab(item)} className={`rounded-full px-4 py-2 text-xs font-semibold transition ${tab === item ? "bg-[#CE0E2D] text-white shadow" : "border border-slate-300 bg-white text-[#365565] hover:border-[#003A5D]"}`}>{item}</button>)}</div>{tab === "Análise Geral" && <><div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6"><KpiCard label="Entradas do período" value={`${brInt.format(totals.entries)} peças`} note={compactMoney(totals.entryValue)} icon={ArrowDownToLine} /><KpiCard label="Saídas do período" value={`${brInt.format(totals.exits)} peças`} note={compactMoney(totals.exitValue)} icon={ArrowUpFromLine} /><KpiCard label="Estoque atual" value={`${brInt.format(totals.stock)} peças`} icon={Boxes} /><KpiCard label="Filiais em evolução" value={brInt.format(branchesImproving)} note="redução de estoque" tone="green" /><KpiCard label="Filiais em regressão" value={brInt.format(branchesRegressing)} note="aumento de estoque" tone="red" /><KpiCard label="Melhor desempenho" value={bestBranch?.branch || "—"} note={bestBranch ? `${brInt.format(bestBranch.production)} peças` : "sem dados"} tone="green" /></div><section className="ancora-card mt-4 p-4"><h2 className="font-semibold text-[#003A5D]">Evolução mensal — Entrada × Saída — Nacional</h2><p className="text-xs text-slate-500">Quantidade de peças por mês</p><ProductivityChart data={data} /></section></>}{tab === "Entrada • Saída • Estoque" && <section className="ancora-card p-4"><h2 className="font-semibold text-[#003A5D]">Fluxo Operacional</h2><p className="mb-3 text-xs text-slate-500">Entrada, saída e posição de estoque por período.</p><div className="overflow-x-auto"><table className="w-full min-w-[800px] text-xs"><thead className="bg-slate-50 text-left text-[10px] uppercase text-slate-500"><tr><th className="p-3">Mês</th><th>Entradas</th><th>Saídas</th><th>Estoque</th><th>Entrada R$</th><th>Saída R$</th></tr></thead><tbody>{data.map(row => <tr key={`${row.month}-${row.branch}`} className="border-t border-slate-100"><td className="p-3 font-semibold text-[#0D4B6A]">{row.month}</td><td>{brInt.format(row.entriesQty)}</td><td>{brInt.format(row.exitsQty)}</td><td>{brInt.format(row.stockQty)}</td><td>{compactMoney(row.entriesValue)}</td><td>{compactMoney(row.exitsValue)}</td></tr>)}</tbody></table></div></section>}{tab === "Metas" && <section className="ancora-card p-4"><div className="mb-3 flex items-center gap-2"><Target className="text-[#CE0E2D]" /><div><h2 className="font-semibold text-[#003A5D]">Metas por filial</h2><p className="text-xs text-slate-500">Realizado versus meta mensal.</p></div></div><div className="h-[360px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={ranked}><CartesianGrid stroke="#E6ECEF" vertical={false} /><XAxis dataKey="branch" /><YAxis /><Tooltip /><Legend /><Bar dataKey="target" name="Meta" fill="#8AA4B2" radius={[4, 4, 0, 0]} /><Bar dataKey="production" name="Realizado" fill="#003A5D" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></section>}{tab === "Gamificação" && <section className="ancora-card p-5"><div className="flex items-center gap-2"><Trophy className="text-amber-500" /><h2 className="font-semibold text-[#003A5D]">Desempenho por filial</h2></div><div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">{ranked.map((branch, index) => <div key={branch.branch} className="rounded-xl border border-slate-200 p-4 text-center"><div className="text-sm font-semibold text-slate-400">#{index + 1}</div><div className="mt-2 text-3xl font-bold text-[#003A5D]">{branch.branch}</div><div className="mt-2 text-sm font-semibold text-green-600">{pct(branch.achievement)}</div><div className="text-[10px] text-slate-500">atingimento</div></div>)}</div></section>}{tab === "Histórico Mensal" && <section className="ancora-card p-4"><div className="mb-3 flex items-center gap-2"><History className="text-[#003A5D]" /><div><h2 className="font-semibold text-[#003A5D]">Histórico Mensal</h2><p className="text-xs text-slate-500">Evolução da saída e tendência ao longo do tempo.</p></div></div><div className="h-[400px]"><ResponsiveContainer width="100%" height="100%"><LineChart data={data}><CartesianGrid stroke="#E6ECEF" vertical={false} /><XAxis dataKey="month" /><YAxis /><Tooltip /><Line type="monotone" dataKey="exitsQty" name="Saída Nacional" stroke="#003A5D" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 7 }} animationDuration={800} /><Line type="monotone" dataKey="targetQty" name="Meta" stroke="#CE0E2D" strokeDasharray="6 5" strokeWidth={2} /></LineChart></ResponsiveContainer></div></section>}</>;
}
