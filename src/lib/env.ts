import { z } from "zod";
const serverSchema=z.object({
  NEXT_PUBLIC_DEMO_MODE:z.string().optional().default("true"),
  NEXT_PUBLIC_APP_URL:z.string().url().optional().default("http://localhost:3000"),
  NEXT_PUBLIC_SUPABASE_URL:z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:z.string().min(1).optional(),
  SUPABASE_SERVICE_ROLE_KEY:z.string().min(1).optional(),
  MAX_IMPORT_MB:z.coerce.number().positive().max(100).default(15),
  MAX_IMPORT_ROWS:z.coerce.number().int().positive().max(250000).default(50000)
});
const parsed=serverSchema.safeParse(process.env);
if(!parsed.success) throw new Error(`Variáveis de ambiente inválidas: ${parsed.error.message}`);
export const env=parsed.data;
export const isDemoMode=env.NEXT_PUBLIC_DEMO_MODE!=="false";
export function assertProductionEnv(){
  if(isDemoMode)return;
  if(!env.NEXT_PUBLIC_SUPABASE_URL||!env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||!env.SUPABASE_SERVICE_ROLE_KEY){
    throw new Error("Produção requer NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY e SUPABASE_SERVICE_ROLE_KEY.");
  }
}
