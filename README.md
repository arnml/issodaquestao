# Isso dá questão: página da revista "Parece difícil"

Next.js na Vercel, e-mails no Turso.

## Rodar no computador
Copie `.env.example` para `.env.local`, use `TURSO_DATABASE_URL=file:local.db` e rode `npm install` e `npm run dev`.

## No ar
Variáveis na Vercel: `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `RESPONSAVEL`, `CONTATO`. Depois de mudar, faça um novo deploy.

## E-mails
`npm run emails` salva `emails.csv`; `npm run emails -- apagar fulano@exemplo.com` apaga quem pediu para sair.
Nunca coloque o CSV no git.

A página é gerada no build; o PDF, as imagens e as letras ficam no cache da Vercel.

A licença da revista e da arte: todos os direitos reservados.

## A célula em 3D (`/celula`)
Questões e explicações em `app/celula/partes.js`, o desenho em `app/celula/cena.js`. Só entra questão com a letra conferida na prova e no gabarito oficiais do Inep, contada com as nossas palavras.
