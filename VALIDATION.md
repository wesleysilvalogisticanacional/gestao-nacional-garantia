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

## Pendências obrigatórias para o go-live

Não publicar antes de concluir e registrar evidências dos itens abaixo:

- executar `npm install`, gerar e versionar `package-lock.json`; o runtime disponível nesta sessão tinha Node 24 e pnpm, mas não o binário npm;
- criar/vincular o projeto Supabase corporativo e executar `supabase migration list`, `supabase db push --dry-run` e `supabase db push`, sem `--include-seed`;
- criar o primeiro usuário Auth e promovê-lo com `supabase/bootstrap_admin.sql.example`;
- configurar variáveis de Production, Site URL e callback no Supabase, domínio HTTPS, Vercel, GitHub/CI, backup/PITR, retenção e rollback;
- executar o preflight e o gate completo com as credenciais reais, sem registrar ou expor a Service Role;
- testar `/api/health` no deployment real, login/logout, RLS e exportação para admin, gestor nacional, gestor de filial e viewer em pelo menos duas filiais;
- importar uma amostra controlada de cada template e validar rejeição de arquivo inválido, idempotência e registro de lote com falha.

Somente os testes contra o ambiente conectado podem aprovar os controles de identidade, RLS efetiva, Storage, domínio e dados reais.
