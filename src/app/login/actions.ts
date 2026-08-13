"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isDemoMode } from "@/lib/env";
import { safeInternalPath } from "@/lib/safe-redirect";

export async function login(formData: FormData) {
  const next = safeInternalPath(String(formData.get("next") || "/dashboard"));
  if (isDemoMode) redirect(next);

  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  if (!email || !password) redirect(`/login?error=${encodeURIComponent("Informe e-mail e senha.")}&next=${encodeURIComponent(next)}`);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(`/login?error=${encodeURIComponent("Usuário ou senha inválidos.")}&next=${encodeURIComponent(next)}`);
  redirect(next);
}
