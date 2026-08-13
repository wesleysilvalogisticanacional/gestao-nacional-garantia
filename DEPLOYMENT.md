# Deploy de Produção — Runbook para Codex

Este repositório foi preparado para um go-live em **GitHub + Vercel + Supabase**. O Codex deve executar os passos abaixo sem reconstruir a aplicação nem reintroduzir componentes removidos do protótipo.

## 0. Pré-requisitos externos

Antes do deploy, devem existir:

- um repositório GitHub corporativo;
- um projeto Supabase de produção;
- um projeto Vercel conectado ao repositório;
- domínio final da aplicação;
- um e-mail corporativo para o primeiro administrador.

Credenciais nunca devem ser commitadas. Use apenas variáveis de ambiente do provedor.

## 1. Instalação e lockfile

```bash
nvm use
npm install
npm run check
```

Commitar o `package-lock.json` criado pelo `npm install`. Depois disso, CI e deploy devem preferir `npm ci`.

## 2. Banco de dados

Instalar/autenticar a Supabase CLI e vincular o projeto:

```bash
supabase login
supabase link --project-ref <PROJECT_REF>
supabase migration list
supabase db push --dry-run
supabase db push
```

**Não usar `--include-seed` em produção.** Os dados mestres obrigatórios (filiais e fabricantes iniciais) estão em migration versionada.

A migration cria:

- tabelas operacionais e fatos;
- índices;
- views analíticas;
- perfis e papéis;
- RLS por filial;
- trilha de auditoria;
- bucket privado `imports`;
- dados mestres mínimos.

## 3. Primeiro administrador

1. Criar/convidar o usuário no Supabase Auth.
2. Copiar `supabase/bootstrap_admin.sql.example` para um arquivo temporário fora do Git, ajustar o e-mail e executar no SQL Editor do projeto.
3. Validar que `profiles.role = 'admin'` e `profiles.active = true`.

## 4. Variáveis de ambiente

Cadastrar no Vercel para **Production**:

```env
NEXT_PUBLIC_DEMO_MODE=false
NEXT_PUBLIC_APP_URL=https://SEU-DOMINIO
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
MAX_IMPORT_MB=15
MAX_IMPORT_ROWS=50000
```

`SUPABASE_SERVICE_ROLE_KEY` é server-only. Nunca usar prefixo `NEXT_PUBLIC_` para essa chave.

Também configurar `NEXT_PUBLIC_DEMO_MODE=true` somente quando for desejado um ambiente Preview sem dados reais. Para um Preview integrado ao banco, usar um projeto/branch Supabase separado.

## 5. Auth URLs

No Supabase Auth:

- Site URL: domínio de produção;
- Redirect URL: `https://SEU-DOMINIO/auth/callback`;
- se houver Preview integrado, adicionar apenas os padrões/URLs de preview necessários.

## 6. Gate antes do deploy

Com as variáveis reais carregadas no shell:

```bash
NODE_ENV=production npm run preflight:prod
npm run lint
npm run typecheck
npm run build
```

O `preflight:prod` falha se o modo demo estiver ligado, se faltarem chaves críticas ou se a URL de produção não usar HTTPS.

## 7. Primeiro deploy

Via integração Git/Vercel:

1. abrir PR;
2. aguardar CI verde;
3. validar Preview;
4. merge em `main`;
5. promover/validar deployment Production.

Alternativamente, se a política da empresa permitir CLI:

```bash
vercel --prod
```

## 8. Carga inicial de dados

A tela `/garantia/importacao` aceita os templates em `templates/` e exige perfil `admin`.

Ordem recomendada:

1. compras;
2. vendas;
3. garantias;
4. contas a receber;
5. produtividade.

Sempre executar **Validar** antes de **Confirmar importação**. Arquivos confirmados são armazenados no bucket privado e cada lote gera registro em `import_batches` e `audit_logs`.

## 9. Smoke test de go-live

Validar obrigatoriamente:

- `/api/health` retorna `ok: true` e `mode: production`;
- usuário não autenticado é redirecionado para `/login`;
- admin acessa todas as filiais;
- gestor de filial só enxerga suas `branch_ids`;
- exportação Excel respeita RLS;
- usuário não-admin recebe 403 na API de importação;
- arquivo inválido não cria fatos;
- arquivo duplicado não duplica fatos;
- Contas a Receber, Índice de Garantia e Produtividade abrem pelo hub;
- dashboard funciona em desktop e menu mobile abre/fecha corretamente;
- logout encerra sessão;
- nenhuma tela de produção exibe dados mockados.

## 10. Rollback

Aplicação: promover novamente o último deployment saudável no Vercel.

Banco: **não editar migration já aplicada**. Criar nova migration reversiva/corretiva, revisar em Preview/Staging e aplicar com `supabase db push`.

Antes de cargas ou migrations de alto impacto, confirmar a política corporativa de backup/PITR e retenção.
