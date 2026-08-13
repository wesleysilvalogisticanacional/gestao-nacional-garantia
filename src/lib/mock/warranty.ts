import type { BranchWarrantySales, ManufacturerPerformance, ProductCritical, StoreWarrantySales, WarrantyTrendPoint } from "@/lib/types";
export const manufacturers:ManufacturerPerformance[]=[
 {manufacturer:"SKF",priority:"Moderada",purchasesQty:188400,purchasesValue:7820000,warrantyQty:1260,warrantyValue:168000,participation:11.8,trend:-8.2},
 {manufacturer:"Sachs",priority:"Crítica",purchasesQty:164800,purchasesValue:6940000,warrantyQty:4580,warrantyValue:432000,participation:30.4,trend:24.5},
 {manufacturer:"Bosch",priority:"Crítica",purchasesQty:212500,purchasesValue:9620000,warrantyQty:5200,warrantyValue:518000,participation:36.5,trend:15.1},
 {manufacturer:"ZF",priority:"Alta",purchasesQty:85400,purchasesValue:4210000,warrantyQty:1980,warrantyValue:172000,participation:12.1,trend:31},
 {manufacturer:"Nakata",priority:"Baixa",purchasesQty:118600,purchasesValue:4980000,warrantyQty:1120,warrantyValue:71000,participation:5,trend:-18.7},
 {manufacturer:"Eaton",priority:"Alta",purchasesQty:72400,purchasesValue:7880000,warrantyQty:1380,warrantyValue:356000,participation:25.1,trend:5.8},
 {manufacturer:"Mahle",priority:"Moderada",purchasesQty:110300,purchasesValue:3980000,warrantyQty:940,warrantyValue:99000,participation:7,trend:-2.4},
 {manufacturer:"Schadek",priority:"Alta",purchasesQty:38600,purchasesValue:2120000,warrantyQty:1560,warrantyValue:129000,participation:9.1,trend:38.8},
 {manufacturer:"Valeo",priority:"Baixa",purchasesQty:146300,purchasesValue:4680000,warrantyQty:730,warrantyValue:66000,participation:4.6,trend:-11.2},
 {manufacturer:"Delphi",priority:"Moderada",purchasesQty:147220,purchasesValue:6470000,warrantyQty:1680,warrantyValue:164000,participation:11.5,trend:2.9}
];
const months=["Set","Out","Nov","Dez","Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago"];
const network=[1.22,1.26,1.24,1.29,1.31,1.32,1.35,1.36,1.38,1.40,1.42,1.43];
const selected=[1.84,1.96,2.04,2.12,2.18,2.29,2.38,2.46,2.55,2.68,2.80,2.93];
export const warrantyTrend:WarrantyTrendPoint[]=months.map((month,i)=>({month,network:network[i],selected:selected[i]}));
export const criticalProducts:ProductCritical[]=[
 {sku:"104800",description:"Kit de embreagem pesado",manufacturer:"Sachs",family:"Embreagem",purchasesQty:12800,warrantyQty:640,index:5,value:182000,participation:12.8,trend:42,criticality:"Crítica"},
 {sku:"VX-45678",description:"Módulo eletrônico 24V",manufacturer:"ZF",family:"Elétrica",purchasesQty:7200,warrantyQty:286,index:3.97,value:118000,participation:8.3,trend:31,criticality:"Crítica"},
 {sku:"OR-22015",description:"Amortecedor traseiro",manufacturer:"Bosch",family:"Suspensão",purchasesQty:15400,warrantyQty:512,index:3.32,value:96000,participation:6.8,trend:22,criticality:"Alta"},
 {sku:"BR-77100",description:"Bomba d’água reforçada",manufacturer:"Schadek",family:"Arrefecimento",purchasesQty:5800,warrantyQty:214,index:3.69,value:81000,participation:5.7,trend:39,criticality:"Crítica"},
 {sku:"FT-33009",description:"Conjunto sincronizador",manufacturer:"Eaton",family:"Transmissão",purchasesQty:4300,warrantyQty:122,index:2.84,value:77000,participation:5.4,trend:12,criticality:"Alta"}
];
export const branches:BranchWarrantySales[]=[
 {uf:"SC",warrantyQty:6724,salesQty:1479167},{uf:"MG",warrantyQty:5013,salesQty:1488775},{uf:"MT",warrantyQty:4455,salesQty:2665087},{uf:"ES",warrantyQty:4408,salesQty:3460618},{uf:"PR",warrantyQty:2876,salesQty:1162264},{uf:"DF",warrantyQty:2322,salesQty:783632},{uf:"GO",warrantyQty:1686,salesQty:874452},{uf:"MS",warrantyQty:1107,salesQty:663154},{uf:"PE",warrantyQty:942,salesQty:574866},{uf:"AL",warrantyQty:637,salesQty:218609},{uf:"RJ",warrantyQty:233,salesQty:20149},{uf:"PA",warrantyQty:133,salesQty:330027}
];
export const stores:StoreWarrantySales[]=branches.flatMap((b,bi)=>Array.from({length:4},(_,i)=>({store:`Loja ${String(bi*4+i+1).padStart(3,"0")}`,uf:b.uf,warrantyQty:Math.max(5,Math.round(b.warrantyQty*(.11+i*.035))),salesQty:Math.max(900,Math.round(b.salesQty*(.12+i*.025)))})));
