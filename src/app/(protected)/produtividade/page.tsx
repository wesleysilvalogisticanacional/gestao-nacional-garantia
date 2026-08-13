import { DashboardShell } from "@/components/dashboard-shell";
import { ProductivityDashboard } from "@/components/productivity-dashboard";
import { getCurrentProfile } from "@/lib/auth";
import { getProductivity } from "@/lib/data/productivity";
export const metadata={title:"Produtividade"};
export default async function Page(){const[profile,data]=await Promise.all([getCurrentProfile(),getProductivity()]);return <DashboardShell title="Acompanhamento Nacional de Garantia" name={profile.fullName}><div className="mb-5"><div className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#55788C]">Operação Nacional</div><h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#0A3F5E]">Produtividade</h1><p className="mt-1 text-sm text-slate-500">Entrada, saída, estoque, metas, gamificação e histórico mensal.</p></div><ProductivityDashboard data={data}/></DashboardShell>}
