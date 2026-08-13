"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { DashboardTopbar } from "@/components/dashboard-topbar";

export function DashboardShell({ children, title, name, exportHref }: { children: React.ReactNode; title: string; name: string; exportHref?: string }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  return <div className="min-h-screen bg-[#F4F6F8]">
    <DashboardSidebar pathname={pathname} />
    {mobileOpen && <><button aria-label="Fechar menu" className="fixed inset-0 z-[60] bg-slate-950/40 backdrop-blur-[1px] lg:hidden" onClick={() => setMobileOpen(false)} /><DashboardSidebar pathname={pathname} mobile onClose={() => setMobileOpen(false)} /></>}
    <main className="lg:ml-[250px]"><DashboardTopbar title={title} name={name} exportHref={exportHref} onMenu={() => setMobileOpen(true)} /><div className="p-4 lg:p-6">{children}</div></main>
  </div>;
}
