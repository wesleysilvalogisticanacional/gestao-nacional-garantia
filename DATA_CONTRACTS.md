# Contratos de Dados

Os templates em `templates/` representam os contratos mínimos de importação. Cabeçalhos são normalizados para minúsculo, sem acentos e com `_`.

## Compras (`purchases`)
Obrigatórios: `date`, `branch_code`, `manufacturer`, `sku`, `quantity`, `gross_value`.
Opcionais: `description`.
Destino: `purchase_facts`.

## Vendas (`sales`)
Obrigatórios: `date`, `branch_code`, `store_code`, `manufacturer`, `sku`, `quantity`, `gross_value`.
Opcionais: `description`.
Destino: `sales_facts`.

## Garantias (`warranties`)
Obrigatórios: `opened_at`, `branch_code`, `manufacturer`, `sku`, `quantity`, `amount`.
Opcionais: `closed_at`, `store_code`, `description`, `provenance`, `status`, `defect_code`.
`provenance`: `Procedente`, `Improcedente` ou `Em análise`.
Destino: `warranty_facts`.

## Contas a Receber (`receivables`)
Obrigatórios: `supplier`, `invoice_number`, `issue_date`, `due_date`, `branch_code`, `total_value`, `open_balance`.
Opcionais: `responsible`, `status`.
Destino: `receivables`.

## Produtividade (`productivity`)
Obrigatórios: `month`, `branch_code`, `entries_qty`, `exits_qty`, `stock_qty`.
Opcionais: `entries_value`, `exits_value`, `stock_value`, `target_qty`, `production_qty`, `collaborators`, `business_days`.
`month` deve ser uma data representando o primeiro dia do mês, ex. `2026-08-01`.
Destino: `productivity_facts`.

## Deduplicação
Compras, vendas, garantias e contas a receber usam `source_hash` SHA-256 para impedir duplicação idêntica. Produtividade faz upsert por `period_month + branch_id`.
