import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { receivables as demoReceivables } from "@/lib/mock/finance";
import type { Receivable } from "@/lib/types";

export type ReceivablesSummary = { invoiceCount: number; supplierCount: number; openBalance: number; overdueBalance: number; onTimeBalance: number };
export type FinanceGroup = { name: string; value: number };
type DatabaseRow = Record<string, unknown>;

function sanitizedSearch(search?: string) {
  return (search || "").replace(/[^A-Za-zÀ-ÿ ._\/-]/g, "").slice(0, 80);
}

function text(value: unknown, fallback = "") {
  return value === null || value === undefined || value === "" ? fallback : String(value);
}

function number(value: unknown) {
  return Number(value || 0);
}

function branchCode(value: unknown) {
  const branch = Array.isArray(value) ? value[0] : value;
  if (!branch || typeof branch !== "object" || !("code" in branch)) return "—";
  return text(branch.code, "—");
}

function mapReceivable(row: DatabaseRow): Receivable {
  return {
    id: text(row.id),
    supplier: text(row.supplier),
    invoiceNumber: text(row.invoice_number),
    issueDate: text(row.issue_date),
    dueDate: text(row.due_date),
    branch: branchCode(row.branches),
    totalValue: number(row.total_value),
    openBalance: number(row.open_balance),
    responsible: text(row.responsible, "—"),
    status: text(row.status, "Aberto"),
  };
}

function demoSummary(): ReceivablesSummary {
  const now = new Date();
  const open = demoReceivables.filter(row => row.openBalance > 0);
  const overdue = open.filter(row => new Date(`${row.dueDate}T00:00:00`) < now);
  return {
    invoiceCount: open.length,
    supplierCount: new Set(open.map(row => row.supplier)).size,
    openBalance: open.reduce((sum, row) => sum + row.openBalance, 0),
    overdueBalance: overdue.reduce((sum, row) => sum + row.openBalance, 0),
    onTimeBalance: open.filter(row => !overdue.includes(row)).reduce((sum, row) => sum + row.openBalance, 0),
  };
}

function groupDemo(dimension: "supplier" | "branch"): FinanceGroup[] {
  const values = new Map<string, number>();
  for (const row of demoReceivables) {
    if (row.openBalance <= 0) continue;
    const key = dimension === "supplier" ? row.supplier : row.branch;
    values.set(key, (values.get(key) || 0) + row.openBalance);
  }
  return [...values].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

export async function getReceivablesSummary(): Promise<ReceivablesSummary> {
  if (isDemoMode) return demoSummary();
  const supabase = await createClient();
  const { data, error } = await supabase.from("v_receivables_summary").select("invoice_count,supplier_count,open_balance,overdue_balance,on_time_balance").single();
  if (error) throw new Error(error.message);
  return { invoiceCount: number(data?.invoice_count), supplierCount: number(data?.supplier_count), openBalance: number(data?.open_balance), overdueBalance: number(data?.overdue_balance), onTimeBalance: number(data?.on_time_balance) };
}

export async function getReceivablesGroups(dimension: "supplier" | "branch"): Promise<FinanceGroup[]> {
  if (isDemoMode) return groupDemo(dimension);
  const supabase = await createClient();
  const view = dimension === "supplier" ? "v_receivables_by_supplier" : "v_receivables_by_branch";
  const { data, error } = await supabase.from(view).select("name,value").order("value", { ascending: false }).limit(30);
  if (error) throw new Error(error.message);
  return (data || []).map((row: DatabaseRow) => ({ name: text(row.name), value: number(row.value) }));
}

export async function getReceivablesPage(search?: string, page = 1, pageSize = 100): Promise<{ rows: Receivable[]; total: number }> {
  const safe = sanitizedSearch(search);
  const safePage = Math.max(1, Math.floor(page));
  const size = Math.min(250, Math.max(10, Math.floor(pageSize)));
  if (isDemoMode) {
    const filtered = safe ? demoReceivables.filter(row => row.supplier.toLowerCase().includes(safe.toLowerCase()) || row.invoiceNumber.includes(safe)) : demoReceivables;
    const start = (safePage - 1) * size;
    return { rows: filtered.slice(start, start + size), total: filtered.length };
  }
  const supabase = await createClient();
  let query = supabase.from("receivables").select("id,supplier,invoice_number,issue_date,due_date,branches(code),total_value,open_balance,responsible,status", { count: "exact" }).gt("open_balance", 0).order("due_date", { ascending: true });
  if (safe) query = query.or(`supplier.ilike.%${safe}%,invoice_number.ilike.%${safe}%`);
  const from = (safePage - 1) * size;
  const { data, error, count } = await query.range(from, from + size - 1);
  if (error) throw new Error(error.message);
  return { rows: (data || []).map((row: DatabaseRow) => mapReceivable(row)), total: count || 0 };
}

export async function getReceivables(search?: string): Promise<Receivable[]> {
  return (await getReceivablesPage(search, 1, 1000)).rows;
}

export async function getReceivablesForExport(search?: string, maxRows = 50000): Promise<Receivable[]> {
  if (isDemoMode) return (await getReceivablesPage(search, 1, maxRows)).rows;
  const all: Receivable[] = [];
  const pageSize = 1000;
  let page = 1;
  let total = Infinity;
  while (all.length < total && all.length < maxRows) {
    const result = await getReceivablesPage(search, page, pageSize);
    total = result.total;
    all.push(...result.rows);
    if (!result.rows.length) break;
    page++;
  }
  if (total > maxRows) throw new Error(`Exportação excede o limite de ${maxRows.toLocaleString("pt-BR")} registros. Aplique um filtro antes de exportar.`);
  return all;
}
