# Validação desta entrega

## Executado localmente em 2026-08-13

- `eslint .`: aprovado, sem erros ou avisos;
- `tsc --noEmit`: aprovado;
- `next build`: aprovado com `NODE_ENV=production` e `NEXT_PUBLIC_DEMO_MODE=false` usando variáveis sintéticas não secretas;
- `scripts/preflight.mjs`: aprovado com a configuração sintética de produção;
- auditoria de `.next/static`: não encontrou `SUPABASE_SERVICE_ROLE_KEY`, referências a mocks ou os dados estáticos removidos do painel de Produtividade;
- rotas protegidas foram compiladas como dinâmicas no build de produção;
- migrations revisadas: RLS está habilitado nas tabelas operacionais, views analíticas usam `security_invoker` e o bucket `imports` é privado;
- regras de importação reforçadas para rejeitar datas de calendário inválidas, data de encerramento inválida e competência de produtividade fora do primeiro dia do mês.

## Executado no Supabase de produção em 2026-08-13

- projeto `pantenvoqauaamgwjabg`, AWS São Paulo (`sa-east-1`), criado e saudável;
- a migration inicial foi aplicada pelo SQL Editor, sem seed; a primeira tentativa foi integralmente revertida pelo banco por um erro de sintaxe no alias reservado `month`; a migration ainda não tinha histórico aplicado, foi corrigida para `as "month"` e só então executada com sucesso;
- a migration de dados mestres foi aplicada sem seed;
- validação no banco confirmou 12 tabelas protegidas por RLS, 22 políticas RLS, bucket privado `imports`, 12 filiais, 10 fabricantes, `v_warranty_network_trend` e `v_product_criticality`.

## Pendências obrigatórias para o go-live

Não publicar antes de concluir e registrar evidências dos itens abaixo:

- executar `npm install`, gerar e versionar `package-lock.json`; o runtime disponível nesta sessão tinha Node 24 e pnpm, mas não o binário npm;
- instalar/autenticar a Supabase CLI, vincular o projeto `pantenvoqauaamgwjabg` e reconciliar o histórico que foi aplicado pelo SQL Editor, sem reaplicar schema:

  ```bash
  supabase link --project-ref pantenvoqauaamgwjabg
  supabase migration repair --status applied 202608130001 202608130002
  supabase migration list
  supabase db push --dry-run
  ```

  O `migration repair` registra somente o histórico confirmado; não executa SQL. Não usar `--include-seed`.
- criar o primeiro usuário Auth e promovê-lo com `supabase/bootstrap_admin.sql.example`;
- configurar variáveis de Production, Site URL e callback no Supabase, domínio HTTPS, Vercel, GitHub/CI, backup/PITR, retenção e rollback;
- executar o preflight e o gate completo com as credenciais reais, sem registrar ou expor a Service Role;
- testar `/api/health` no deployment real, login/logout, RLS e exportação para admin, gestor nacional, gestor de filial e viewer em pelo menos duas filiais;
- importar uma amostra controlada de cada template e validar rejeição de arquivo inválido, idempotência e registro de lote com falha.

Somente os testes contra o ambiente conectado podem aprovar os controles de identidade, RLS efetiva, Storage, domínio e dados reais.
