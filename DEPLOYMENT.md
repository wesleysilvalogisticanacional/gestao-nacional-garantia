# Deploy de Produção — servidor Windows próprio

Este runbook substitui o deploy em Vercel. A aplicação continua em GitHub + Supabase, mas será executada em um computador ou servidor Windows da empresa. Não publicar com `NEXT_PUBLIC_DEMO_MODE=true` e não salvar credenciais no repositório.

## 0. Pré-requisitos

- host Windows dedicado ou mantido ligado durante todo o período de operação;
- DNS corporativo para o domínio final, por exemplo `garantia.suaempresa.com`;
- certificado TLS válido para o domínio (ou PKI corporativa confiada por todos os computadores da rede);
- Node.js 24 e npm 11 instalados para a conta de serviço que executará a aplicação;
- proxy reverso HTTPS, como Caddy ou IIS, encaminhando somente para `127.0.0.1:3000`;
- acesso de saída HTTPS do host para `*.supabase.co`;
- projeto Supabase de produção e e-mail corporativo do primeiro administrador.

Não exponha a porta `3000` à rede. O único acesso externo deve passar pelo proxy HTTPS.

## 1. Código e lockfile

No computador que fará o build, clone o repositório e execute:

```powershell
nvm use 24
npm install
npm run check
git add package-lock.json
git commit -m "Add npm lockfile"
git push origin main
```

Depois que `package-lock.json` estiver versionado, use `npm ci` nos servidores e na CI.

## 2. Banco de dados

O projeto Supabase de produção é `pantenvoqauaamgwjabg`. As migrations iniciais foram executadas pelo SQL Editor e precisam ser reconciliadas pela CLI antes de qualquer `db push` futuro:

```powershell
supabase login
supabase link --project-ref pantenvoqauaamgwjabg
supabase migration repair --status applied 202608130001 202608130002
supabase migration list
supabase db push --dry-run
```

`migration repair` apenas registra o histórico confirmado; não executa SQL. Não usar `--include-seed` em produção. Para toda alteração futura, criar uma nova migration, revisar o `--dry-run` e então usar `supabase db push`.

## 3. Primeiro administrador

1. Criar ou convidar o usuário no Supabase Auth.
2. Copiar `supabase/bootstrap_admin.sql.example` para um arquivo temporário fora do Git, ajustar o e-mail e executar no SQL Editor.
3. Confirmar `profiles.role = 'admin'` e `profiles.active = true`.

## 4. Variáveis de produção

No host, crie `C:\ANCORA\gestao-nacional-garantia\.env.production` com permissões apenas para Administradores e para a conta de serviço. Nunca copie esse arquivo para Git, e-mail, chat ou logs.

```env
NODE_ENV=production
NEXT_PUBLIC_DEMO_MODE=false
NEXT_PUBLIC_APP_URL=https://SEU-DOMINIO
NEXT_PUBLIC_SUPABASE_URL=https://pantenvoqauaamgwjabg.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
MAX_IMPORT_MB=15
MAX_IMPORT_ROWS=50000
```

`SUPABASE_SERVICE_ROLE_KEY` é somente do servidor. Não usar prefixo `NEXT_PUBLIC_` e não a informar ao proxy reverso ou ao navegador.

Exemplo de ACL, ajustando a conta de serviço corporativa:

```powershell
icacls .env.production /inheritance:r
icacls .env.production /grant:r "Administrators:F" "DOMINIO\conta-servico:R"
```

## 5. Build e execução local

Use um diretório sem permissão de escrita para usuários comuns, por exemplo `C:\ANCORA\gestao-nacional-garantia`:

```powershell
git clone https://github.com/wesleysilvalogisticanacional/gestao-nacional-garantia.git C:\ANCORA\gestao-nacional-garantia
cd C:\ANCORA\gestao-nacional-garantia
nvm use 24
npm ci
$env:NODE_ENV = 'production'
npm run check:prod
npm run build
npm run start:onprem
```

O processo deve responder somente em `http://127.0.0.1:3000`. Pare o teste com `Ctrl+C` antes de configurá-lo como serviço/tarefa de inicialização.

## 6. HTTPS e proxy reverso

Copie `infra/onprem/Caddyfile.example` para a configuração do Caddy, substitua `SEU-DOMINIO` e reinicie o proxy. Para um domínio público, o Caddy pode emitir certificado automaticamente quando DNS e portas 80/443 estiverem corretamente direcionados. Em rede interna, use certificado da PKI corporativa; `tls internal` só é aceitável se a CA do Caddy estiver instalada e confiada em todos os clientes.

No Supabase Auth configure:

- Site URL: `https://SEU-DOMINIO`;
- Redirect URL: `https://SEU-DOMINIO/auth/callback`.

## 7. Inicialização automática e atualização

Crie uma tarefa agendada ou serviço Windows sob uma conta de serviço restrita para executar `scripts\start-onprem.cmd` com diretório inicial `C:\ANCORA\gestao-nacional-garantia`. O processo precisa iniciar no boot e ser reiniciado após falha. Não o execute como usuário administrador interativo.

Para atualizar, com janela de manutenção definida:

```powershell
git pull --ff-only origin main
npm ci
$env:NODE_ENV = 'production'
npm run check:prod
npm run build
# reinicie somente o serviço/tarefa da aplicação após o build aprovado
```

Mantenha o último commit saudável identificado para rollback. Caso uma versão falhe, faça `git checkout <commit-saudavel>`, execute `npm ci`, `npm run build` e reinicie o serviço. Para banco, nunca edite migration aplicada: crie migration corretiva.

## 8. Gate de go-live

Antes de liberar usuários, validar:

- `https://SEU-DOMINIO/api/health` retorna `ok: true` e `mode: production`;
- usuário anônimo é redirecionado para `/login`;
- RLS para admin, gestor nacional, gestor de filial e viewer em pelo menos duas filiais;
- exportação e API de importação respeitam o escopo;
- importação inválida não grava fatos; duplicada é idempotente; lote com erro fica `failed`;
- hub abre Contas a Receber, Índice de Garantia e Produtividade;
- backup/PITR/retenção do Supabase, monitoramento do host e plano de rollback estão definidos.
