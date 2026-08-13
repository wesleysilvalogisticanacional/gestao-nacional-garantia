# Mapa Protótipo → Produção

| Módulo / indicador | Fonte de produção |
|---|---|
| Peças/Valor Comprado | `purchase_facts` |
| Peças/Valor em Garantia | `warranty_facts` |
| Índice Garantia Qtd | `sum(warranty.quantity) / sum(purchase.quantity)` |
| Índice Garantia Valor | `sum(warranty.amount) / sum(purchase.gross_value)` |
| Fabricantes | `v_manufacturer_performance` |
| Produtos/SKUs | `v_product_criticality` |
| Garantia sobre Vendas por Filial | `v_branch_warranty_sales` |
| Índice por Loja | `v_store_warranty_sales` |
| Contas a Receber | `receivables` |
| Produtividade / Entrada / Saída / Estoque | `productivity_facts` / `v_productivity_monthly` |
| Arquivos importados | Supabase Storage bucket privado `imports` |
| Auditoria | `import_batches` + `audit_logs` |

## Regras visuais preservadas
- Hub com Contas a Receber, Índice de Garantia e Produtividade.
- Identidade ANCORA: `#003A5D`, `#CE0E2D`, `#3DAE2B`.
- Fabricantes sem Score, Gap Rede, Status e sem aba Ranking.
- Filiais em dois níveis: filial e loja.
