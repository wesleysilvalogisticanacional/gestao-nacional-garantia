import type { ProductivityRow } from "@/lib/types";
const months=["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago"];
const entries=[4700,3800,5200,6150,5050,5000,5900,2850],exits=[7150,4450,5250,4550,5000,6400,6900,2800];
export const productivity:ProductivityRow[]=months.map((month,i)=>({month,branch:"Nacional",entriesQty:entries[i],exitsQty:exits[i],stockQty:19391-Math.round(i*250),entriesValue:entries[i]*148,exitsValue:exits[i]*121,stockValue:(19391-i*250)*112,targetQty:6000,productionQty:exits[i],collaborators:12,businessDays:22}));
