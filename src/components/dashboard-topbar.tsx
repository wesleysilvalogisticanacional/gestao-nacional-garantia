"use client";
import Link from "next/link";
import { Download, CalendarDays, Menu } from "lucide-react";
import { initials } from "@/lib/utils";

export function DashboardTopbar({ title, name, exportHref, onMenu }: { title: string; name: string; exportHref?: string; onMenu?: () => void }) {
  return <div className="sticky top-0 z-30 flex h-[64px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:px-7">
    <div className="flex min-w-0 items-center gap-3"><button onClick={onMenu} aria-label="Abrir menu" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 text-[#003A5D] hover:bg-slate-50 lg:hidden"><Menu size={19} /></button><div className="truncate text-[16px] font-semibold text-[#003A5D] sm:text-[18px]">{title}</div></div>
    <div className="flex items-center gap-2">{exportHref && <Link href={exportHref} className="hidden h-9 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-[11px] font-semibold text-[#003A5D] hover:shadow-sm md:flex"><Download size={14} />Exportar Excel</Link>}<div className="hidden h-9 items-center gap-2 rounded-lg border border-slate-300 border-l-[3px] border-l-[#CE0E2D] bg-slate-50 px-3 text-[11px] font-semibold text-[#003A5D] sm:flex"><CalendarDays size={14} />Últimos 12 meses</div><div className="grid h-9 w-9 place-items-center rounded-full border-2 border-slate-200 bg-sky-50 text-[11px] font-bold text-[#003A5D]">{initials(name)}</div></div>
  </div>;
}
