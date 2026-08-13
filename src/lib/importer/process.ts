import { createHash } from "node:crypto";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { dateValue, numberValue, type ImportRow } from "./parse";

export type ImportKind = "purchases" | "sales" | "warranties" | "receivables" | "productivity";
export type ValidationError = { line: number; field: string; description: string };
type DatabaseRow = Record<string, unknown>;
type AdminClient = ReturnType<typeof createAdminClient>;
type MasterData = {
  client: AdminClient;
  branches: Map<string, string>;
  manufacturers: Map<string, string>;
  products: Map<string, string>;
  stores: Map<string, string>;
};

const required: Record<ImportKind, string[]> = {
  purchases: ["date", "branch_code", "manufacturer", "sku", "quantity", "gross_value"],
  sales: ["date", "branch_code", "store_code", "manufacturer", "sku", "quantity", "gross_value"],
  warranties: ["opened_at", "branch_code", "manufacturer", "sku", "quantity", "amount"],
  receivables: ["supplier", "invoice_number", "issue_date", "due_date", "branch_code", "total_value", "open_balance"],
  productivity: ["month", "branch_code", "entries_qty", "exits_qty", "stock_qty"],
};

const numeric: Record<ImportKind, string[]> = {
  purchases: ["quantity", "gross_value"],
  sales: ["quantity", "gross_value"],
  warranties: ["quantity", "amount"],
  receivables: ["total_value", "open_balance"],
  productivity: ["entries_qty", "entries_value", "exits_qty", "exits_value", "stock_qty", "stock_value", "target_qty", "production_qty", "collaborators", "business_days"],
};

const kindSchema = z.enum(["purchases", "sales", "warranties", "receivables", "productivity"]);

function text(value: unknown) {
  return String(value ?? "").trim();
}

function rows(value: unknown): DatabaseRow[] {
  return Array.isArray(value) ? value.filter((row): row is DatabaseRow => typeof row === "object" && row !== null && !Array.isArray(row)) : [];
}

function chunks<T>(items: T[], size = 400) {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, (index + 1) * size));
}

function hash(kind: string, row: unknown) {
  return createHash("sha256").update(kind + JSON.stringify(row)).digest("hex");
}

export function parseKind(value: string | null): ImportKind {
  return kindSchema.parse(value);
}

export function validateRows(kind: ImportKind, imported: ImportRow[]) {
  const errors: ValidationError[] = [];
  imported.forEach((row, index) => {
    for (const field of required[kind]) {
      if (row[field] === undefined || row[field] === null || String(row[field]).trim() === "") errors.push({ line: index + 2, field, description: "Campo obrigatório ausente." });
    }
    const dateFields = kind === "purchases" || kind === "sales" ? ["date"] : kind === "warranties" ? ["opened_at"] : kind === "receivables" ? ["issue_date", "due_date"] : ["month"];
    for (const field of dateFields) {
      if (row[field] && !dateValue(row[field])) errors.push({ line: index + 2, field, description: "Data inválida. Use DD/MM/AAAA ou AAAA-MM-DD." });
    }
    if (kind === "warranties" && row.closed_at && !dateValue(row.closed_at)) errors.push({ line: index + 2, field: "closed_at", description: "Data de encerramento inválida." });
    if (kind === "productivity" && row.month && dateValue(row.month) && !dateValue(row.month).endsWith("-01")) errors.push({ line: index + 2, field: "month", description: "O mês deve informar o primeiro dia do período." });
    for (const field of numeric[kind]) {
      if (row[field] !== undefined && row[field] !== null && String(row[field]).trim() !== "") {
        const value = numberValue(row[field]);
        if (!Number.isFinite(value) || value < 0) errors.push({ line: index + 2, field, description: "Valor numérico inválido ou negativo." });
      }
    }
    if (kind === "warranties" && row.provenance && !["Procedente", "Improcedente", "Em análise"].includes(String(row.provenance))) errors.push({ line: index + 2, field: "provenance", description: "Use Procedente, Improcedente ou Em análise." });
  });
  return errors;
}

async function masters(): Promise<MasterData> {
  const client = createAdminClient();
  const [branchResult, manufacturerResult, productResult, storeResult] = await Promise.all([
    client.from("branches").select("id,code"),
    client.from("manufacturers").select("id,name"),
    client.from("products").select("id,sku"),
    client.from("stores").select("id,code,branch_id"),
  ]);
  return {
    client,
    branches: new Map(rows(branchResult.data).map(row => [text(row.code).toUpperCase(), text(row.id)])),
    manufacturers: new Map(rows(manufacturerResult.data).map(row => [text(row.name).toLowerCase(), text(row.id)])),
    products: new Map(rows(productResult.data).map(row => [text(row.sku).toLowerCase(), text(row.id)])),
    stores: new Map(rows(storeResult.data).map(row => [`${text(row.branch_id)}|${text(row.code).toLowerCase()}`, text(row.id)])),
  };
}

async function ensureManufacturer(client: AdminClient, manufacturers: Map<string, string>, name: string) {
  const key = name.toLowerCase();
  const existing = manufacturers.get(key);
  if (existing) return existing;
  const { data, error } = await client.from("manufacturers").upsert({ name }, { onConflict: "name" }).select("id").single();
  if (error || !data?.id) throw error || new Error("Fabricante não pôde ser criado.");
  const id = String(data.id);
  manufacturers.set(key, id);
  return id;
}

async function ensureProduct(client: AdminClient, products: Map<string, string>, sku: string, manufacturerId: string, description?: string) {
  const key = sku.toLowerCase();
  const existing = products.get(key);
  if (existing) return existing;
  const { data, error } = await client.from("products").upsert({ sku, description: description || sku, manufacturer_id: manufacturerId }, { onConflict: "sku" }).select("id").single();
  if (error || !data?.id) throw error || new Error("Produto não pôde ser criado.");
  const id = String(data.id);
  products.set(key, id);
  return id;
}

async function ensureStore(client: AdminClient, stores: Map<string, string>, branchId: string, code: string) {
  const key = `${branchId}|${code.toLowerCase()}`;
  const existing = stores.get(key);
  if (existing) return existing;
  const { data, error } = await client.from("stores").upsert({ branch_id: branchId, code, name: code }, { onConflict: "branch_id,code" }).select("id").single();
  if (error || !data?.id) throw error || new Error("Loja não pôde ser criada.");
  const id = String(data.id);
  stores.set(key, id);
  return id;
}

export async function persistRows(kind: ImportKind, imported: ImportRow[], batchId: string) {
  const { client, branches, manufacturers, products, stores } = await masters();
  const output: DatabaseRow[] = [];

  for (const importedRow of imported) {
    const branchCode = text(importedRow.branch_code).toUpperCase();
    const branchId = branches.get(branchCode);
    if (!branchId) throw new Error(`Filial não cadastrada: ${branchCode}`);

    if (kind === "receivables") {
      const row = { supplier: text(importedRow.supplier), invoice_number: text(importedRow.invoice_number), issue_date: dateValue(importedRow.issue_date), due_date: dateValue(importedRow.due_date), branch_id: branchId, total_value: numberValue(importedRow.total_value), open_balance: numberValue(importedRow.open_balance), responsible: text(importedRow.responsible), status: text(importedRow.status) || "Aberto" };
      output.push({ ...row, source_hash: hash(kind, row), import_batch_id: batchId });
      continue;
    }
    if (kind === "productivity") {
      const row = { period_month: dateValue(importedRow.month), branch_id: branchId, entries_qty: numberValue(importedRow.entries_qty), entries_value: numberValue(importedRow.entries_value), exits_qty: numberValue(importedRow.exits_qty), exits_value: numberValue(importedRow.exits_value), stock_qty: numberValue(importedRow.stock_qty), stock_value: numberValue(importedRow.stock_value), target_qty: numberValue(importedRow.target_qty), production_qty: numberValue(importedRow.production_qty), collaborators: numberValue(importedRow.collaborators), business_days: numberValue(importedRow.business_days) };
      output.push({ ...row, source_hash: hash(kind, row), import_batch_id: batchId });
      continue;
    }

    const manufacturer = text(importedRow.manufacturer);
    const manufacturerId = await ensureManufacturer(client, manufacturers, manufacturer);
    const sku = text(importedRow.sku);
    const productId = await ensureProduct(client, products, sku, manufacturerId, text(importedRow.description) || sku);

    if (kind === "purchases") {
      const row = { fact_date: dateValue(importedRow.date), branch_id: branchId, manufacturer_id: manufacturerId, product_id: productId, quantity: numberValue(importedRow.quantity), gross_value: numberValue(importedRow.gross_value) };
      output.push({ ...row, source_hash: hash(kind, row), import_batch_id: batchId });
    }
    if (kind === "sales") {
      const storeId = await ensureStore(client, stores, branchId, text(importedRow.store_code));
      const row = { fact_date: dateValue(importedRow.date), branch_id: branchId, store_id: storeId, manufacturer_id: manufacturerId, product_id: productId, quantity: numberValue(importedRow.quantity), gross_value: numberValue(importedRow.gross_value) };
      output.push({ ...row, source_hash: hash(kind, row), import_batch_id: batchId });
    }
    if (kind === "warranties") {
      const storeCode = text(importedRow.store_code);
      const storeId = storeCode ? await ensureStore(client, stores, branchId, storeCode) : null;
      const row = { opened_at: dateValue(importedRow.opened_at), closed_at: importedRow.closed_at ? dateValue(importedRow.closed_at) : null, branch_id: branchId, store_id: storeId, manufacturer_id: manufacturerId, product_id: productId, quantity: numberValue(importedRow.quantity), amount: numberValue(importedRow.amount), provenance: text(importedRow.provenance) || "Em análise", status: text(importedRow.status) || "Aberto", defect_code: text(importedRow.defect_code) };
      output.push({ ...row, source_hash: hash(kind, row), import_batch_id: batchId });
    }
  }

  const table = { purchases: "purchase_facts", sales: "sales_facts", warranties: "warranty_facts", receivables: "receivables", productivity: "productivity_facts" }[kind];
  let inserted = 0;
  let ignored = 0;
  for (const part of chunks(output)) {
    const conflict = kind === "productivity" ? "period_month,branch_id" : "source_hash";
    const { data, error } = await client.from(table).upsert(part, { onConflict: conflict, ignoreDuplicates: kind !== "productivity" }).select("id");
    if (error) throw error;
    inserted += data?.length || 0;
    ignored += part.length - (data?.length || 0);
  }
  return { inserted, ignored };
}
