# Portaria Magnalog

> Memória de projeto do Claude Code. Curto e de alto sinal.

Controle de entrada e saída de caminhões da guarita da Magnalog: entrada pelo
celular Android da portaria, liberação da saída pelo escritório, comprovante do
motorista por CPF + placa. Nasceu do artefato "Portaria Digital" do claude.ai.
**Separado do TMS** (`tms-magnalog`): outro repositório, outro banco, sem
integração entre os dois.

## Stack

TypeScript · Next.js 14 (App Router) · React 18 · Prisma 5 + PostgreSQL (Neon,
`sa-east-1`) · NextAuth 4 (só usuário e senha) · Tailwind 3 · Cloudflare R2 · npm.
Funções da Vercel em `gru1` (`vercel.json`).

## Comandos

- **Instalar:** `npm install`
- **Dev:** `npm run dev`
- **Teste:** `npm test` (node:test + tsx, pasta `tests/`)
- **Typecheck:** `npx tsc --noEmit` — fecha limpo; manter assim.
- **Lint:** `npm run lint` — zero erros; manter assim.
- **Build local:** `npx next build` (o `npm run build` roda `prisma migrate deploy` e é para a Vercel).

## Banco

- Aqui **se usa `prisma migrate`** normalmente (`npm run db:migrate`), ao
  contrário do TMS: o banco nasceu vazio e o histórico de migrations está completo.
- O build da Vercel aplica as migrations pendentes (`prisma migrate deploy`).
- O `.env` local aponta para o **ramo `dev` do Neon**, nunca para produção.
- Seed: `npm run db:seed` cria a empresa Magna Log e o primeiro ADMIN (variáveis
  `ADMIN_*` do `.env`).

## Deploy

Push na `main` publica pela integração GitHub→Vercel (time magna-log). Testar no
localhost antes de qualquer push.

## Regras do domínio

- Funções: `ADMIN` (tudo + contas), `ESCRITORIO` (libera saída, regras, lista do
  dia), `PORTARIA` (entrada e saída). Contas **só o admin cria**; não existe
  cadastro livre.
- Toda rota da API chama `exigirSessao(funcoes)` (`src/lib/sessao.ts`) e filtra
  por `empresaId` da sessão. Toda página chama `exigirPagina` (`src/lib/pagina.ts`).
  Esconder aba não é permissão.
- A tabela `Empresa` existe para o condomínio (AGV, Golden Log) entrar um dia,
  mas hoje só há a Magnalog e **não há tela para criar empresa**.
- `Registro.clientId` é gerado no aparelho e é único: o reenvio da fila sem
  internet não pode duplicar registro.
- Dados pessoais (CPF, RG, CNH, fotos): o motorista só vê o próprio registro, sem
  fotos e com CPF mascarado. Fotos só com link temporário do R2.

## Convenções

- Comentários e mensagens de commit em português, commit sem acento.
- Imports por `@/*` (`./src/*`).
- Componente em `src/components/` não importa o Prisma; quem fala com o banco são
  as rotas e os server components.
- Arquivo novo até ~350 linhas; passou disso, dividir.
