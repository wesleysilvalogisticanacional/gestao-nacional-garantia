# Handoff para Codex — Produção Real

## Missão

Colocar **Gestão Nacional de Garantia — Rede ANCORA** em produção a partir deste repositório, preservando a identidade visual, os módulos e as decisões de produto já aprovadas. Não reconstruir o protótipo: concluir integração, testes, infraestrutura e deploy.

## Regras não negociáveis

1. Produção deve usar `NEXT_PUBLIC_DEMO_MODE=false`.
2. Nenhum mock pode aparecer em Production.
3. `SUPABASE_SERVICE_ROLE_KEY` nunca pode chegar ao client bundle, logs públicos ou Git.
4. RLS deve permanecer habilitado e testado.
5. Não reintroduzir a aba **Ranking**.
6. Não reintroduzir **Score**, **Gap Rede** ou **Status** nas tabelas de fabricantes.
7. A visão **Filiais** deve manter:
   - Garantia sobre Vendas por Filial;
   - Índice de Garantia por Loja;
   - filtros no cabeçalho.
8. O hub deve manter os três acessos: Contas a Receber, Índice de Garantia e Produtividade.
9. Alterações de schema são sempre novas migrations; nunca editar uma migration já aplicada em produção.
10. Não usar seed em banco de produção. Dados mestres obrigatórios estão em migration.

## Ordem de execução

```bash
nvm use
npm install
npm run check
```

Depois:

1. Commitar `package-lock.json`.
2. Criar/conectar Supabase de produção.
3. Rodar `supabase link --project-ref <ref>`.
4. Rodar `supabase migration list` e `supabase db push --dry-run`.
5. Rodar `supabase db push`.
6. Criar primeiro usuário no Supabase Auth e promovê-lo com `supabase/bootstrap_admin.sql.example`.
7. Configurar variáveis no Vercel conforme `.env.example` e `DEPLOYMENT.md`.
8. Configurar Site URL e callback do Supabase Auth.
9. Rodar com credenciais reais:

```bash
NODE_ENV=production npm run preflight:prod
npm run check
```

10. Criar/usar repositório GitHub, proteger `main` e aguardar CI verde.
11. Conectar ao Vercel e validar Preview.
12. Fazer deploy Production.
13. Executar smoke tests de `DEPLOYMENT.md`.
14. Importar uma amostra controlada de cada template antes da carga integral.

## Gate de produção

Não publicar enquanto qualquer item abaixo falhar:

- `NEXT_PUBLIC_DEMO_MODE=false`;
- `/api/health` informa `mode=production`;
- login obrigatório;
- RLS validada por papel e filial;
- usuário de filial não acessa outra filial por tela, API ou exportação;
- Service Role não está no client bundle;
- importação inválida não grava fatos;
- duplicação é idempotente;
- lote com falha fica registrado como `failed`;
- exportação respeita o escopo do usuário;
- CI, lint, typecheck e build verdes;
- backup/PITR/retenção definidos;
- domínio HTTPS ativo;
- rollback validado.

## Documentos obrigatórios

- `DEPLOYMENT.md` — runbook passo a passo.
- `PRODUCTION_CHECKLIST.md` — checklist de go-live.
- `SECURITY.md` — modelo de acesso e segurança.
- `DATA_CONTRACTS.md` — contratos de importação.
- `MIGRATION_MAP.md` — origem protótipo → produção.
- `OPERATIONS.md` — operação, dados e futura integração ERP.
- `VALIDATION.md` — o que já foi validado e o que precisa rodar no ambiente conectado.
- `AGENTS.md` — regras de implementação para agentes.

## Referências visuais

- `docs/reference/hub-referencia.png`
- `docs/reference/garantia-prototipo-v8.html`
- `docs/reference/produtividade-prototipo.html`
