import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { productivity as demoProductivity } from "@/lib/mock/productivity";
import type { ProductivityRow } from "@/lib/types";

type DatabaseRow = Record<string, unknown>;

function text(value: unknown) {
  return value === null || value === undefined ? "" : String(value);
}

function number(value: unknown) {
  return Number(value || 0);
}

export async function getProductivity(): Promise<ProductivityRow[]> {
  if (isDemoMode) return demoProductivity;
  const supabase = await createClient();
  const { data, error } = await supabase.from("v_productivity_monthly").select("month_label,branch_code,entries_qty,exits_qty,stock_qty,entries_value,exits_value,stock_value,target_qty,production_qty,collaborators,business_days").order("period_month");
  if (error) throw new Error(error.message);
  return (data || []).map((row: DatabaseRow) => ({
    month: text(row.month_label),
    branch: text(row.branch_code),
    entriesQty: number(row.entries_qty),
    exitsQty: number(row.exits_qty),
    stockQty: number(row.stock_qty),
    entriesValue: number(row.entries_value),
    exitsValue: number(row.exits_value),
    stockValue: number(row.stock_value),
    targetQty: number(row.target_qty),
    productionQty: number(row.production_qty),
    collaborators: number(row.collaborators),
    businessDays: number(row.business_days),
  }));
}
