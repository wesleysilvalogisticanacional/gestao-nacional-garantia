import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { branches as demoBranches, criticalProducts as demoProducts, manufacturers as demoManufacturers, stores as demoStores, warrantyTrend as demoTrend } from "@/lib/mock/warranty";
import type { BranchWarrantySales, ManufacturerPerformance, ProductCritical, StoreWarrantySales, WarrantyTrendPoint } from "@/lib/types";

type DatabaseRow = Record<string, unknown>;

function text(value: unknown, fallback = "") {
  return value === null || value === undefined || value === "" ? fallback : String(value);
}

function number(value: unknown) {
  return Number(value || 0);
}

function priority(value: unknown): ManufacturerPerformance["priority"] {
  const item = text(value);
  return item === "Crítica" || item === "Alta" || item === "Moderada" || item === "Baixa" ? item : "Moderada";
}

function criticality(value: unknown): ProductCritical["criticality"] {
  const item = text(value);
  return item === "Crítica" || item === "Alta" || item === "Moderada" ? item : "Moderada";
}

export async function getManufacturerPerformance(): Promise<ManufacturerPerformance[]> {
  if (isDemoMode) return demoManufacturers;
  const supabase = await createClient();
  const { data, error } = await supabase.from("v_manufacturer_performance").select("manufacturer_id,manufacturer,purchases_qty,purchases_value,warranty_qty,warranty_value,participation,trend,priority").order("warranty_value", { ascending: false });
  if (error) throw new Error(error.message);
  return (data || []).map((row: DatabaseRow) => ({ manufacturerId: text(row.manufacturer_id), manufacturer: text(row.manufacturer), purchasesQty: number(row.purchases_qty), purchasesValue: number(row.purchases_value), warrantyQty: number(row.warranty_qty), warrantyValue: number(row.warranty_value), participation: number(row.participation), trend: number(row.trend), priority: priority(row.priority) }));
}

export async function getWarrantyTrend(): Promise<WarrantyTrendPoint[]> {
  if (isDemoMode) return demoTrend;
  const supabase = await createClient();
  const { data, error } = await supabase.from("v_warranty_network_trend").select("month,network_index,selected_index").order("month_date");
  if (error) throw new Error(error.message);
  return (data || []).map((row: DatabaseRow) => ({ month: text(row.month), network: number(row.network_index), selected: number(row.selected_index) }));
}

export async function getCriticalProducts(): Promise<ProductCritical[]> {
  if (isDemoMode) return demoProducts;
  const supabase = await createClient();
  const { data, error } = await supabase.from("v_product_criticality").select("sku,description,manufacturer,family,purchases_qty,warranty_qty,warranty_index,warranty_value,participation,trend,criticality").order("warranty_index", { ascending: false }).limit(50);
  if (error) throw new Error(error.message);
  return (data || []).map((row: DatabaseRow) => ({ sku: text(row.sku), description: text(row.description), manufacturer: text(row.manufacturer), family: text(row.family), purchasesQty: number(row.purchases_qty), warrantyQty: number(row.warranty_qty), index: number(row.warranty_index), value: number(row.warranty_value), participation: number(row.participation), trend: number(row.trend), criticality: criticality(row.criticality) }));
}

export async function getManufacturerNames(): Promise<string[]> {
  if (isDemoMode) return demoManufacturers.map(item => item.manufacturer).sort((a, b) => a.localeCompare(b));
  const supabase = await createClient();
  const { data, error } = await supabase.from("manufacturers").select("name").eq("active", true).order("name");
  if (error) throw new Error(error.message);
  return (data || []).map((row: DatabaseRow) => text(row.name));
}

export async function getBranchWarrantySales(months = 12, manufacturer?: string): Promise<BranchWarrantySales[]> {
  if (isDemoMode) {
    const factor = Math.max(1, Math.min(months, 36)) / 12 * (manufacturer ? 0.13 : 1);
    return demoBranches.map(item => ({ ...item, warrantyQty: Math.round(item.warrantyQty * factor), salesQty: Math.round(item.salesQty * factor) }));
  }
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fn_branch_warranty_sales", { p_months: months, p_manufacturer: manufacturer || null });
  if (error) throw new Error(error.message);
  return (data || []).map((row: DatabaseRow) => ({ branchId: text(row.branch_id), uf: text(row.branch_code), warrantyQty: number(row.warranty_qty), salesQty: number(row.sales_qty) }));
}

export async function getStoreWarrantySales(branchCode?: string, months = 12, manufacturer?: string): Promise<StoreWarrantySales[]> {
  if (isDemoMode) {
    const base = branchCode ? demoStores.filter(item => item.uf === branchCode) : demoStores;
    const factor = Math.max(1, Math.min(months, 36)) / 12 * (manufacturer ? 0.13 : 1);
    return base.map(item => ({ ...item, warrantyQty: Math.round(item.warrantyQty * factor), salesQty: Math.round(item.salesQty * factor) }));
  }
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fn_store_warranty_sales", { p_months: months, p_manufacturer: manufacturer || null, p_branch_code: branchCode || null });
  if (error) throw new Error(error.message);
  return (data || []).slice(0, 100).map((row: DatabaseRow) => ({ storeId: text(row.store_id), store: text(row.store_name), uf: text(row.branch_code), warrantyQty: number(row.warranty_qty), salesQty: number(row.sales_qty) }));
}
