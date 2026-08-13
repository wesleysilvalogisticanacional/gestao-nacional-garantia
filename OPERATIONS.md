# Operação e Dados

## Fonte inicial

O go-live está preparado para ingestão controlada por CSV/XLSX através do módulo de Importação. Os contratos de cada base estão documentados em `DATA_CONTRACTS.md` e há templates em `templates/`.

## Integração ERP

A arquitetura separa UI, data-access e persistência. Uma integração futura com ERP/Benner deve alimentar as mesmas tabelas de fatos (`purchase_facts`, `sales_facts`, `warranty_facts`, `receivables`, `productivity_facts`) usando chaves idempotentes e mantendo `audit_logs`. Não inserir credenciais de ERP no frontend.

## Monitoramento recomendado

- erros 5xx e latência das rotas `/api/import` e `/api/export`;
- falhas em `import_batches`;
- crescimento das tabelas de fatos;
- consultas lentas das views analíticas;
- uso do Storage `imports`;
- eventos de autenticação e tentativas de acesso negadas.

## Carga de dados

O endpoint de importação limita o lote para proteger memória e tempo de execução. Bases muito maiores devem migrar para processo assíncrono/bulk import, mantendo a UI apenas para acompanhamento de status.
