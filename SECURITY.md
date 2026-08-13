# Segurança e Acesso

## Modelo de autorização

- `admin`: leitura nacional, importações e administração de dados.
- `national_manager`: leitura nacional.
- `branch_manager`: leitura apenas das filiais em `profiles.branch_ids`.
- `viewer`: leitura apenas do escopo de filial configurado.

A autorização de dados é executada no PostgreSQL por **Row Level Security (RLS)**. A interface não é a barreira de segurança.

## Chaves

- Publishable key: permitida no frontend/server SSR.
- Service Role: somente servidor, usada pela rota administrativa de importação e nunca exposta ao browser.

## Autenticação

O fluxo SSR usa cookies, refresh em `proxy.ts` e valida a identidade com `getClaims()`. Redirects de login/callback aceitam apenas caminhos internos para evitar open redirect.

## Importação

- admin-only;
- limite de tamanho e de linhas por lote;
- validação antes da persistência;
- hash de origem para deduplicação;
- arquivo original em bucket privado;
- lote com status `processing/completed/failed`;
- audit log por importação confirmada.

## Headers

A aplicação envia HSTS, `nosniff`, frame deny, referrer policy e permissions policy. Se a organização exigir CSP estrito, implementar nonce por request conforme o runtime/deploy escolhido antes do go-live.

## Testes mínimos de RLS

Criar quatro usuários de teste (admin, national_manager, branch_manager, viewer) e validar consultas/exports em duas filiais diferentes. Um teste visual não substitui o teste direto de autorização.
