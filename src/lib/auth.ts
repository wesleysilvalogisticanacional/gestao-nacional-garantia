import { cache } from "react";
import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { Role } from "@/lib/types";
export type CurrentProfile={id:string;fullName:string;role:Role;branchIds:string[]};
export const getCurrentProfile=cache(async():Promise<CurrentProfile>=>{
  if(isDemoMode)return{id:"demo-user",fullName:"Usuário Demo",role:"admin",branchIds:[]};
  const supabase=await createClient();
  const {data:claims,error}=await supabase.auth.getClaims();
  if(error||!claims?.claims?.sub)redirect("/login");
  const {data,error:profileError}=await supabase.from("profiles").select("id,full_name,role,branch_ids").eq("id",claims.claims.sub).eq("active",true).single();
  if(profileError||!data)throw new Error("Perfil do usuário não encontrado.");
  return{id:data.id,fullName:data.full_name||"Usuário",role:data.role as Role,branchIds:data.branch_ids||[]};
});
export function assertAdmin(profile:CurrentProfile){if(profile.role!=="admin")throw new Error("Acesso restrito a administradores.")}
