# AGENTS.md — instruções para Codex

## Objetivo
Este repositório é a versão de produção do sistema **Gestão Nacional de Garantia — Rede ANCORA**. Preserve a identidade visual e os fluxos definidos nos protótipos em `docs/reference/`.

## Stack obrigatória
- Next.js App Router + TypeScript strict.
- React + Tailwind CSS.
- Recharts para gráficos.
- Supabase PostgreSQL/Auth/RLS/Storage.
- Validação de dados no servidor antes de qualquer escrita.

## Regras críticas
1. Nunca expor `SUPABASE_SERVICE_ROLE_KEY` ao browser ou em variáveis `NEXT_PUBLIC_*`.
2. Toda consulta de usuário deve respeitar RLS. Service Role é permitida apenas em operações administrativas já autorizadas no servidor.
3. Não remover policies RLS para “resolver” erros de acesso.
4. Não colocar dados operacionais reais em commits, seeds, logs ou fixtures.
5. `NEXT_PUBLIC_DEMO_MODE=false` é obrigatório em produção.
6. Importações devem passar por validação antes da confirmação e registrar `import_batches` + `audit_logs`.
7. Manter as colunas removidas pelo usuário fora da interface de Fabricantes: **Score, Gap Rede e Status** não devem voltar.
8. O menu de performance não deve reintroduzir a aba **Ranking**.
9. Preservar a tela de Filiais com dois níveis: **Garantia sobre Vendas por Filial** e **Índice de Garantia por Loja**.
10. Não alterar cores institucionais principais: azul `#003A5D`, vermelho `#CE0E2D`, verde `#3DAE2B`.

## Antes de mergear
Execute: `npm run lint`, `npm run typecheck`, `npm run build`.
Faça smoke test em `/dashboard`, `/financeiro/contas-a-receber`, `/garantia/indice`, `/garantia/fabricantes`, `/garantia/filiais`, `/produtividade`, `/garantia/importacao`.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
