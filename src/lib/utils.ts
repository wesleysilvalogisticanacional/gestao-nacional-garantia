import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export const brInt = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
export const brPct = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const brMoney = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export function compactNumber(value:number){return new Intl.NumberFormat("pt-BR",{notation:"compact",maximumFractionDigits:1}).format(value)}
export function compactMoney(value:number){return new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL",notation:"compact",maximumFractionDigits:1}).format(value)}
export function pct(value:number){return `${brPct.format(value)}%`}
export function initials(name?:string|null){if(!name)return "WA";return name.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]?.toUpperCase()).join("")||"WA"}
