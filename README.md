# Controle das parcelas da bicicleta

Site est�tico para GitHub Pages, com marca��es compartilhadas por meio do Supabase.

## 1. Criar o banco

1. Crie um projeto Supabase gratuito.
2. Abra o **SQL Editor**, crie uma consulta e execute todo o conte�do de `supabase-schema.sql`.
3. Em **Project Settings  API Keys**, copie a **Project URL** e a **Publishable key** (`sb_publishable_...`).
4. Abra `config.js` e substitua os dois textos `COLE_AQUI_...` pelos valores do seu projeto.

O site � p�blico e as pol�ticas deste SQL permitem que qualquer pessoa com o endere�o veja e altere as marca��es. N�o inclua nomes, dados banc�rios ou informa��es pessoais na tabela.

## 2. O site no GitHub Pages

O reposit�rio p�blico j� foi criado e o GitHub Pages est� configurado na branch `main`, pasta `/ (root)`. O endere�o do site �:

`https://devferrarini.github.io/controle-bicicleta-eletrica/`

O site j� est� publicado. As marca��es compartilhadas ser�o ativadas assim que as etapas do Supabase acima forem conclu�das.

## Observa��o

O primeiro vencimento foi considerado como 30/11/2026. O banco guarda somente n�mero da parcela, vencimento, status pago e hor�rio da �ltima marca��o. A chave `anon/public` aparece no c�digo do navegador; por isso, a seguran�a depende das pol�ticas RLS instaladas pelo SQL.

