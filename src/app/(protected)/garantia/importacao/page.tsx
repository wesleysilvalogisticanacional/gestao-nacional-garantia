import { DashboardShell } from "@/components/dashboard-shell";
import { ImportPanel } from "@/components/import-panel";
import { getCurrentProfile } from "@/lib/auth";
export const metadata={title:"Importação"};
export default async function Page(){const profile=await getCurrentProfile();return <DashboardShell title="Importação de Dados" name={profile.fullName}><div className="mb-5"><div className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#55788C]">Administração de Dados</div><h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#0A3F5E]">Importação</h1><p className="mt-1 text-sm text-slate-500">Validação, importação e auditoria das bases que alimentam os painéis.</p></div>{profile.role==="admin"?<ImportPanel/>:<div className="ancora-card border-l-4 border-l-amber-500 p-5 text-sm text-slate-600">Seu perfil é somente leitura. A importação está disponível apenas para administradores.</div>}</DashboardShell>}
