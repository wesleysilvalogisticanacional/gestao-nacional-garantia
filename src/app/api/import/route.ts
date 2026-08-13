import { NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/auth";
import { env, isDemoMode } from "@/lib/env";
import { parseImportFile } from "@/lib/importer/parse";
import { parseKind, persistRows, validateRows } from "@/lib/importer/process";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Falha na importação.";
}

export async function POST(request: Request) {
  let batchId: string | null = null;
  try {
    const profile = await getCurrentProfile();
    if (profile.role !== "admin") {
      return NextResponse.json({ error: "Acesso restrito a administradores." }, { status: 403 });
    }

    if (isDemoMode) {
      return NextResponse.json({ ok: true, demo: true, rowsTotal: 9842, rowsInserted: 9824, rowsIgnored: 18, errors: [] });
    }

    const url = new URL(request.url);
    let kind;
    try {
      kind = parseKind(url.searchParams.get("kind"));
    } catch {
      return NextResponse.json({ error: "Tipo de importação inválido." }, { status: 400 });
    }
    const mode = url.searchParams.get("mode") || "validate";
    if (!['validate', 'confirm'].includes(mode)) {
      return NextResponse.json({ error: "Modo de importação inválido." }, { status: 400 });
    }

    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Arquivo obrigatório." }, { status: 400 });
    if (file.size > env.MAX_IMPORT_MB * 1024 * 1024) {
      return NextResponse.json({ error: `Arquivo excede ${env.MAX_IMPORT_MB} MB.` }, { status: 413 });
    }

    const rows = await parseImportFile(file);
    if (rows.length === 0) return NextResponse.json({ error: "Arquivo sem registros de dados." }, { status: 422 });
    if (rows.length > env.MAX_IMPORT_ROWS) {
      return NextResponse.json({ error: `Arquivo excede o limite de ${env.MAX_IMPORT_ROWS.toLocaleString('pt-BR')} registros por lote.` }, { status: 413 });
    }

    const errors = validateRows(kind, rows);
    if (errors.length) return NextResponse.json({ ok: false, rowsTotal: rows.length, errors: errors.slice(0, 200) }, { status: 422 });
    if (mode === "validate") return NextResponse.json({ ok: true, rowsTotal: rows.length, rowsInserted: 0, rowsIgnored: 0, errors: [] });

    const admin = createAdminClient();
    const { data: batch, error: batchError } = await admin
      .from("import_batches")
      .insert({ kind, file_name: file.name, rows_total: rows.length, created_by: profile.id })
      .select("id")
      .single();
    if (batchError) throw batchError;
    batchId = batch.id;

    const path = `${kind}/${new Date().toISOString().slice(0, 10)}/${batch.id}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { error: uploadError } = await admin.storage.from("imports").upload(path, file, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });
    if (uploadError) throw uploadError;

    const result = await persistRows(kind, rows, batch.id);
    const { error: updateError } = await admin
      .from("import_batches")
      .update({ file_path: path, rows_inserted: result.inserted, rows_ignored: result.ignored, status: "completed", finished_at: new Date().toISOString() })
      .eq("id", batch.id);
    if (updateError) throw updateError;

    await admin.from("audit_logs").insert({
      user_id: profile.id,
      action: "import",
      entity: kind,
      entity_id: batch.id,
      metadata: { file: file.name, ...result },
    });

    return NextResponse.json({ ok: true, batchId: batch.id, rowsTotal: rows.length, rowsInserted: result.inserted, rowsIgnored: result.ignored, errors: [] });
  } catch (error: unknown) {
    const message = errorMessage(error);
    if (batchId && !isDemoMode) {
      try {
        const admin = createAdminClient();
        await admin.from("import_batches").update({
          status: "failed",
          error_summary: { message },
          finished_at: new Date().toISOString(),
        }).eq("id", batchId);
      } catch {
        // Preserve the original error response; observability will capture the failure.
      }
    }
    console.error("[api/import]", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
