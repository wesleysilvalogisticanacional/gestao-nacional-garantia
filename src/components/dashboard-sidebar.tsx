import Link from "next/link";
import { AncoraLogo } from "@/components/logo";
import { Home, Factory, Boxes, MapPinned, Upload, WalletCards, FileSearch, Gauge, ArrowLeft, LogOut, X } from "lucide-react";

const sections = [
  { title: "Navegação", items: [["/dashboard", "Início", Home]] as const },
  { title: "Financeiro / Garantia", items: [["/financeiro/contas-a-receber", "Contas a Receber", WalletCards], ["/financeiro/detalhamento", "Detalhamento", FileSearch]] as const },
  { title: "Performance / Garantia", items: [["/garantia/indice", "Índice Geral", Gauge], ["/garantia/fabricantes", "Fabricantes", Factory], ["/garantia/produtos", "Produtos", Boxes], ["/garantia/filiais", "Filiais", MapPinned], ["/garantia/importacao", "Importação", Upload]] as const },
  { title: "Operação", items: [["/produtividade", "Produtividade", Gauge]] as const },
];

export function DashboardSidebar({ pathname, mobile = false, onClose }: { pathname: string; mobile?: boolean; onClose?: () => void }) {
  const item = (href: string, label: string, Icon: React.ComponentType<{ size?: number }>) => {
    const active = pathname === href;
    return <Link onClick={onClose} href={href} className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition ${active ? "bg-[#CE0E2D] font-semibold text-white shadow-[0_7px_18px_rgba(206,14,45,.24)]" : "text-slate-100 hover:bg-white/10"}`}>{active && <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r bg-white" />}<Icon size={16} />{label}</Link>;
  };

  return <aside className={`${mobile ? "fixed inset-y-0 left-0 z-[70] flex w-[285px]" : "fixed inset-y-0 left-0 z-40 hidden w-[250px] lg:flex"} overflow-y-auto border-r-2 border-[#CE0E2D] bg-gradient-to-b from-[#003A5D] via-[#00476C] to-[#00324F] text-white flex-col`}>
    <div className="flex h-[84px] items-center gap-3 border-b border-white/15 px-5"><AncoraLogo className="h-14 w-auto" /><div className="text-sm font-semibold">Garantia Analytics</div>{mobile && <button onClick={onClose} aria-label="Fechar menu" className="ml-auto rounded-lg p-2 text-white/80 hover:bg-white/10"><X size={20} /></button>}</div>
    <nav className="space-y-5 p-3">{sections.map(section => <div key={section.title}><div className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[.15em] text-sky-200/70">{section.title}</div>{section.items.map(([href, label, Icon]) => <div key={href}>{item(href, label, Icon)}</div>)}</div>)}</nav>
    <div className="mt-auto p-4"><Link onClick={onClose} href="/dashboard" className="flex items-center gap-2 rounded-lg border border-white/25 px-3 py-2 text-xs text-white/90 hover:bg-white/10"><ArrowLeft size={15} />Voltar ao início</Link><Link href="/logout" className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-white/75 hover:bg-white/10 hover:text-white"><LogOut size={15} />Sair</Link><div className="mt-3 rounded-lg border border-white/15 bg-white/5 p-3 text-[10px] leading-relaxed text-sky-100/75"><b className="mb-1 block text-white">Produção</b>Supabase • RLS • auditoria</div></div>
  </aside>;
}
