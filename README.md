# Controle das parcelas da bicicleta eletrica

Site estatico para GitHub Pages, com 27 parcelas de R$ 185,19 e sincronizacao pelo Supabase.

## Comprovantes Pix

Depois de marcar uma parcela como paga, use **Anexar comprovante Pix** para enviar um PDF, PNG ou JPG de ate 5 MB. O arquivo e cifrado no navegador com AES-GCM antes do envio. A chave e derivada de um codigo privado digitado localmente com PBKDF2; o Supabase recebe somente o arquivo cifrado. Para abrir o comprovante em outro aparelho, digite o mesmo codigo privado. Compartilhem esse codigo por um canal privado e escolham uma frase longa e exclusiva.

## Configuracao

1. No Supabase SQL Editor, execute `supabase-schema.sql`.
2. Publique a pasta no GitHub Pages.

O site permite leitura e alteracao publica das marcacoes para quem tiver o link. Os comprovantes enviados ficam cifrados no armazenamento.
