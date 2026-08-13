import { cn } from "@/lib/utils";
const styles:Record<string,string>={Crítica:"bg-red-50 text-red-700 critical-pulse",Alta:"bg-orange-50 text-orange-700",Moderada:"bg-sky-50 text-sky-700",Baixa:"bg-green-50 text-green-700",Crítico:"bg-red-50 text-red-700 critical-pulse",Vencido:"bg-red-50 text-red-700","No prazo":"bg-green-50 text-green-700",Aberto:"bg-amber-50 text-amber-700"};
export function StatusBadge({value}:{value:string}){return <span className={cn("inline-flex rounded-md px-2 py-1 text-[11px] font-semibold",styles[value]||"bg-slate-100 text-slate-700")}>{value}</span>}
