export type Role = "admin" | "national_manager" | "branch_manager" | "viewer";
export type ManufacturerPerformance = {
  manufacturerId?: string; manufacturer:string; purchasesQty:number; purchasesValue:number;
  warrantyQty:number; warrantyValue:number; participation:number; trend:number; priority:"Crítica"|"Alta"|"Moderada"|"Baixa";
};
export type WarrantyTrendPoint = { month:string; network:number; selected:number };
export type ProductCritical = { sku:string; description:string; manufacturer:string; family:string; purchasesQty:number; warrantyQty:number; index:number; value:number; participation:number; trend:number; criticality:"Crítica"|"Alta"|"Moderada" };
export type BranchWarrantySales = { branchId?:string; uf:string; warrantyQty:number; salesQty:number };
export type StoreWarrantySales = { storeId?:string; store:string; uf:string; warrantyQty:number; salesQty:number };
export type Receivable = { id?:string; supplier:string; invoiceNumber:string; issueDate:string; dueDate:string; branch:string; totalValue:number; openBalance:number; responsible:string; status:string };
export type ProductivityRow = { month:string; branch:string; entriesQty:number; exitsQty:number; stockQty:number; entriesValue:number; exitsValue:number; stockValue:number; targetQty:number; productionQty:number; collaborators:number; businessDays:number };
