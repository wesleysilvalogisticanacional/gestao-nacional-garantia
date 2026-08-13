-- Dados mestres mínimos necessários em todos os ambientes.
-- Mantidos em migration (e não dependentes de seed) para que o deploy de produção seja reprodutível.
insert into public.branches(code,name,state) values
('AL','Filial Alagoas','AL'),
('DF','Filial Distrito Federal','DF'),
('ES','Filial Espírito Santo','ES'),
('GO','Filial Goiás','GO'),
('MG','Filial Minas Gerais','MG'),
('MS','Filial Mato Grosso do Sul','MS'),
('MT','Filial Mato Grosso','MT'),
('PA','Filial Pará','PA'),
('PE','Filial Pernambuco','PE'),
('PR','Filial Paraná','PR'),
('RJ','Filial Rio de Janeiro','RJ'),
('SC','Filial Santa Catarina','SC')
on conflict(code) do update set name=excluded.name,state=excluded.state,active=true;

insert into public.manufacturers(name) values
('SKF'),('Bosch'),('Sachs'),('ZF'),('Eaton'),('Nakata'),('Schadek'),('Mahle'),('Delphi'),('Valeo')
on conflict(name) do update set active=true;
