# Controle das parcelas da bicicleta

Site est�tico para GitHub Pages, com marca��es compartilhadas por meio do Supabase.

## 1. Criar o banco

1. Crie um projeto Supabase gratuito.
2. Abra o **SQL Editor**, crie uma consulta e execute todo o conte�do de `supabase-schema.sql`.
3. Em **Project Settings  API**, copie a **Project URL** e a **anon/public key**.
4. Abra `config.js` e substitua os dois textos `COLE_AQUI_...` pelos valores do seu projeto.

O site � p�blico e as pol�ticas deste SQL permitem que qualquer pessoa com o endere�o veja e altere as marca��es. N�o inclua nomes, dados banc�rios ou informa��es pessoais na tabela.

## 2. Publicar pelo GitHub

1. Crie um reposit�rio p�blico chamado `controle-bicicleta-eletrica` e envie os arquivos desta pasta para a raiz da branch `main`.
2. No reposit�rio, abra **Settings  Pages**.
3. Em **Build and deployment**, escolha **Deploy from a branch**, branch `main` e pasta `/ (root)`, depois salve.
4. Aguarde o GitHub Pages publicar. O endere�o ser� `https://SEU-USUARIO.github.io/controle-bicicleta-eletrica/`.

## Observa��o

O primeiro vencimento foi considerado como 30/11/2026. O banco guarda somente n�mero da parcela, vencimento, status pago e hor�rio da �ltima marca��o. A chave `anon/public` aparece no c�digo do navegador; por isso, a seguran�a depende das pol�ticas RLS instaladas pelo SQL.

