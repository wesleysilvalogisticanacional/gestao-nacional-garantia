"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, UploadCloud } from "lucide-react";
import { toast } from "sonner";

type Kind = "purchases" | "sales" | "warranties" | "receivables" | "productivity";
type ImportError = { line: number; field: string; description: string };
type ImportResult = {
  ok?: boolean;
  error?: string;
  rowsTotal?: number;
  rowsInserted?: number;
  rowsIgnored?: number;
  errors?: ImportError[];
};

const labels: Record<Kind, string> = {
  purchases: "Compras",
  sales: "Vendas",
  warranties: "Garantias",
  receivables: "Contas a Receber",
  productivity: "Produtividade",
};

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Falha na importação.";
}

export function ImportPanel() {
  const [kind, setKind] = useState<Kind>("purchases");
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [validated, setValidated] = useState(false);

  async function submit(mode: "validate" | "confirm") {
    if (!file) {
      toast.error("Selecione um arquivo.");
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch(`/api/import?kind=${kind}&mode=${mode}`, { method: "POST", body: form });
      const data: ImportResult = await response.json();
      setResult(data);
      if (!response.ok) {
        setValidated(false);
        toast.error(data.error || "Arquivo possui divergências.");
        return;
      }
      if (mode === "validate") {
        setValidated(true);
        toast.success("Validação concluída.");
      } else {
        setValidated(false);
        toast.success("Importação concluída.");
      }
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return <div className="ancora-card p-5"><div className="grid gap-3 lg:grid-cols-[250px_1fr]"><label className="text-xs font-semibold text-slate-600">Tipo de base<select value={kind} onChange={event => { setKind(event.target.value as Kind); setValidated(false); setResult(null); }} className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"><option value="purchases">Compras</option><option value="sales">Vendas</option><option value="warranties">Garantias</option><option value="receivables">Contas a Receber</option><option value="productivity">Produtividade</option></select></label><label className="text-xs font-semibold text-slate-600">Arquivo .xlsx ou .csv<input type="file" accept=".xlsx,.csv" onChange={event => { setFile(event.target.files?.[0] || null); setValidated(false); setResult(null); }} className="mt-1 block h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-sky-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-[#003A5D]" /></label></div><div className="mt-5 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center"><UploadCloud className="mx-auto text-[#2A7394]" size={42} /><h3 className="mt-3 font-semibold text-[#003A5D]">Importação real — {labels[kind]}</h3><p className="mx-auto mt-1 max-w-xl text-xs leading-relaxed text-slate-500">Primeiro valide. Somente após uma validação sem erros o botão de confirmação é liberado. Arquivos confirmados são registrados em lote e auditados.</p><div className="mt-5 flex justify-center gap-2"><button disabled={loading || !file} onClick={() => submit("validate")} className="rounded-lg border border-[#003A5D] bg-white px-5 py-2.5 text-xs font-semibold text-[#003A5D] disabled:opacity-40">{loading ? "Processando..." : "Validar arquivo"}</button><button disabled={loading || !validated || !file} onClick={() => submit("confirm")} className="rounded-lg bg-[#CE0E2D] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-40">Confirmar importação</button></div></div>{result && <div className={`mt-4 rounded-xl border p-4 ${result.ok ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}`}><div className="flex items-center gap-2 font-semibold">{result.ok ? <CheckCircle2 size={18} className="text-green-600" /> : <AlertTriangle size={18} className="text-red-600" />}{result.ok ? "Processamento concluído" : "Validação encontrou problemas"}</div><div className="mt-2 grid gap-2 text-xs sm:grid-cols-3"><div>Registros: <b>{result.rowsTotal ?? 0}</b></div><div>Inseridos: <b>{result.rowsInserted ?? 0}</b></div><div>Ignorados/duplicados: <b>{result.rowsIgnored ?? 0}</b></div></div>{Array.isArray(result.errors) && result.errors.length > 0 && <div className="mt-3 max-h-64 overflow-auto rounded-lg bg-white p-2 text-xs"><table className="w-full"><thead><tr className="text-left text-slate-500"><th>Linha</th><th>Campo</th><th>Descrição</th></tr></thead><tbody>{result.errors.map((error, index) => <tr className="border-t border-slate-100" key={`${error.line}-${error.field}-${index}`}><td className="py-2">{error.line}</td><td>{error.field}</td><td>{error.description}</td></tr>)}</tbody></table></div>}</div>}</div>;
}
