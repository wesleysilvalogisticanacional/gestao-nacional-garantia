# Gestão Nacional de Garantia — Rede ANCORA

Aplicação de produção derivada dos protótipos de **Contas a Receber**, **Índice de Garantia** e **Produtividade**. O hub central leva aos três módulos e o backend é estruturado em Supabase.

## Stack

- Next.js App Router + React + TypeScript.
- Tailwind CSS + Recharts + Lucide.
- Supabase PostgreSQL + Auth + Row Level Security + Storage.
- GitHub Actions para CI.
- Servidor Windows/Node próprio ou container Node para deploy.

## Rotas principais

- `/dashboard` — Gestão Nacional de Garantia.
- `/financeiro/contas-a-receber` — visão geral financeira.
- `/financeiro/detalhamento` — detalhamento de NFs e saldo.
- `/garantia/indice` — cockpit de índice de garantia.
- `/garantia/fabricantes` — fabricantes, sem Score/Gap Rede/Status.
- `/garantia/produtos` — SKUs críticos.
- `/garantia/filiais` — garantia sobre vendas + índice por loja.
- `/garantia/importacao` — importação real com validação e auditoria.
- `/produtividade` — análise geral, fluxo, metas, gamificação e histórico.

## Ambiente local

```bash
nvm use
npm install
cp .env.example .env.local
npm run dev
```

O `.env.example` inicia em modo demonstração para permitir validar a interface sem credenciais. Produção exige `NEXT_PUBLIC_DEMO_MODE=false` e passa pelo preflight obrigatório.

## Banco e segurança

As migrations em `supabase/migrations/` criam schema, índices, RLS, views analíticas, auditoria, Storage privado e dados mestres mínimos. `supabase/seed.sql` é somente para desenvolvimento/staging e não é necessário no banco de produção.

Papéis:

- `admin` — leitura nacional + importação;
- `national_manager` — leitura nacional;
- `branch_manager` — leitura limitada a `branch_ids`;
- `viewer` — leitura no escopo configurado.

## Importações

Templates: `templates/`.

Fluxo: **validar → corrigir → confirmar → lote/auditoria → dashboards**.

Tipos suportados: compras, vendas, garantias, contas a receber e produtividade.

## Comandos de qualidade

```bash
npm run lint
npm run typecheck
npm run build
npm run check
```

Antes de Production, com variáveis reais:

```bash
NODE_ENV=production npm run preflight:prod
npm run check:prod
```

## Entrega ao Codex

Começar por `CODEX.md` e `DEPLOYMENT.md`. O Codex deve integrar credenciais/provedores, rodar migrations/testes e fazer o deploy — não reconstruir as telas.
