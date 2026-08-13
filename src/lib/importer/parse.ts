import ExcelJS from "exceljs";
import Papa from "papaparse";

export type ImportRow = Record<string, unknown>;

export function normalizeHeader(value: unknown) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

export function numberValue(value: unknown) {
  if (typeof value === "number") return value;
  const source = String(value ?? "").trim();
  if (!source) return 0;
  const normalized = source.includes(",") ? source.replace(/\./g, "").replace(",", ".") : source.replace(/[^0-9.-]/g, "");
  const result = Number(normalized);
  return Number.isFinite(result) ? result : NaN;
}

function calendarDate(year: number, month: number, day: number) {
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return "";
  return `${year.toString().padStart(4, "0")}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
}

export function dateValue(value: unknown) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  const source = String(value ?? "").trim();
  const iso = source.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return calendarDate(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  const locale = source.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
  if (locale) return calendarDate(Number(locale[3]), Number(locale[2]), Number(locale[1]));
  return "";
}

function cellValue(value: unknown): unknown {
  if (typeof value === "object" && value !== null && "text" in value) {
    return (value as { text?: unknown }).text ?? value;
  }
  return value;
}

export async function parseImportFile(file: File): Promise<ImportRow[]> {
  const bytes = Buffer.from(await file.arrayBuffer());
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith(".csv")) {
    const result = Papa.parse<Record<string, unknown>>(bytes.toString("utf8"), { header: true, skipEmptyLines: true, transformHeader: normalizeHeader });
    if (result.errors.length) throw new Error(`CSV inválido: ${result.errors[0].message}`);
    return result.data;
  }
  if (lowerName.endsWith(".xlsx") || lowerName.endsWith(".xlsm")) {
    const workbook = new ExcelJS.Workbook();
    // ExcelJS 4 declares a legacy global Buffer type that is incompatible with
    // Node 24's generic Buffer declaration, although the runtime value is valid.
    await workbook.xlsx.load(bytes as never);
    const worksheet = workbook.worksheets[0];
    if (!worksheet) throw new Error("Planilha sem abas.");
    const headers = (worksheet.getRow(1).values as unknown[]).slice(1).map(normalizeHeader);
    const rows: ImportRow[] = [];
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;
      const values = row.values as unknown[];
      const imported: ImportRow = {};
      let hasData = false;
      headers.forEach((header, index) => {
        const value = cellValue(values[index + 1]);
        if (value !== null && value !== undefined && String(value).trim() !== "") hasData = true;
        imported[header] = value;
      });
      if (hasData) rows.push(imported);
    });
    return rows;
  }
  throw new Error("Formato não suportado. Use .csv ou .xlsx.");
}
