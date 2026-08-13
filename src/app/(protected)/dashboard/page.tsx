import { AppHeader } from "@/components/app-header";
import { HubClient } from "@/components/hub/hub-client";
import { getCurrentProfile } from "@/lib/auth";
export const metadata = { title: "Gestão Nacional de Garantia" };
export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const [profile, params] = await Promise.all([getCurrentProfile(), searchParams]);
  const q = params.q || "";
  return <div className="min-h-screen bg-[radial-gradient(circle_at_80%_20%,rgba(20,167,184,.06),transparent_25%),linear-gradient(180deg,#fff,#f8fafb)]"><AppHeader name={profile.fullName} search={q} /><main className="mx-auto max-w-[1800px] px-5 pb-16 pt-12 sm:px-8 sm:pt-16"><div className="mb-10"><h1 className="text-[clamp(38px,5vw,72px)] font-bold leading-none tracking-[-.045em] text-[#073A5C]">Gestão Nacional de Garantia</h1><p className="mt-5 text-[clamp(17px,2vw,28px)] text-[#234B65]">Selecione um painel para análise</p></div><HubClient initialQuery={q} /></main></div>;
}
