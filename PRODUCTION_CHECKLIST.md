# Checklist de Go-Live

## Código e CI
- [ ] `package-lock.json` gerado e commitado.
- [ ] `npm run lint` verde.
- [ ] `npm run typecheck` verde.
- [ ] `npm run build` verde.
- [ ] `NODE_ENV=production npm run preflight:prod` verde.
- [ ] CI verde em `main`.

## Supabase
- [ ] Projeto de produção criado em organização corporativa.
- [ ] `supabase migration list` sem divergências.
- [ ] `supabase db push --dry-run` revisado.
- [ ] Migrations aplicadas sem erro.
- [ ] Produção não recebeu `--include-seed`.
- [ ] Bucket `imports` privado.
- [ ] Primeiro usuário admin criado e testado.
- [ ] Auth Site URL e callback corretos.

## Segurança
- [ ] `NEXT_PUBLIC_DEMO_MODE=false` em Production.
- [ ] Service Role somente server-side.
- [ ] Teste de RLS: admin, gestor nacional, gestor de filial e viewer.
- [ ] Gestor de filial não acessa outra filial por URL/API/export.
- [ ] Usuário não-admin recebe 403 em importação.
- [ ] Open redirect testado no login/callback.
- [ ] Nenhum dado real/sensível está commitado no repositório.

## Dados
- [ ] Compras importadas e conferidas.
- [ ] Vendas importadas e conferidas.
- [ ] Garantias importadas e conferidas.
- [ ] Contas a receber importadas e conferidas.
- [ ] Produtividade importada e conferida.
- [ ] Reimportação de lote duplicado não duplica fatos.
- [ ] Lote com erro fica `failed`.
- [ ] Totais do dashboard conciliados contra fonte oficial.

## Aplicação
- [ ] Hub abre Contas a Receber, Índice de Garantia e Produtividade.
- [ ] Fabricantes sem Score, Gap Rede e Status.
- [ ] Não existe aba Ranking.
- [ ] Filiais exibe Garantia sobre Vendas e Índice por Loja.
- [ ] Exportação Excel testada por perfil.
- [ ] Menu mobile testado.
- [ ] Logout testado.
- [ ] `/api/health` responde 200 e `mode=production`.

## Infraestrutura e operação
- [ ] Ambiente interno de homologação ou release candidate validado antes do Production.
- [ ] Host Windows dedicado, com energia, rede e atualização operacional definidas.
- [ ] Aplicação configurada para iniciar automaticamente sob uma conta de serviço restrita.
- [ ] Proxy reverso HTTPS ativo; a porta 3000 não está exposta à rede.
- [ ] Domínio customizado e HTTPS ativos.
- [ ] Backup/PITR e retenção definidos.
- [ ] Observabilidade/logs definidos.
- [ ] Responsável por dados definido.
- [ ] Responsável técnico definido.
- [ ] Plano de rollback validado.
