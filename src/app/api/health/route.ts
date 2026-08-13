import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/env";
export async function GET(){return NextResponse.json({ok:true,service:"gestao-nacional-garantia",mode:isDemoMode?"demo":"production",timestamp:new Date().toISOString()})}
