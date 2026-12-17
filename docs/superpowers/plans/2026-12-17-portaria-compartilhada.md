# Portaria compartilhada — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Uma portaria para várias empresas, com cadastro próprio aprovado por empresa, dono da plataforma, até 2 admins com remoção em 7 dias e porteiro restrito ao pátio e suspenso após 30 dias sem registro.

**Architecture:** O acesso deixa de ser `Usuario.empresaId` e passa a ser a tabela `Vinculo` (usuário × empresa × situação). A sessão carrega a lista de empresas aprovadas a cada requisição (callback `jwt`, que já relê o usuário). Escritório e admin têm exatamente uma empresa; o porteiro tem uma ou mais. Toda consulta filtra por `empresaId in eu.empresas`; toda gravação confere a empresa contra essa lista. Prazos (7 e 30 dias) são aplicados de forma preguiçosa, na leitura da sessão e da aba Usuários, sem Cron.

**Tech Stack:** Next.js 14 App Router, Prisma 5 + Postgres (Neon), NextAuth 4 JWT, Tailwind, node:test + tsx.

**Spec:** `docs/superpowers/specs/2026-12-17-portaria-compartilhada-design.md`

## Global Constraints

- Toda rota da equipe chama `exigirSessao` e filtra por empresa no servidor; nada confia no navegador.
- Componente em `src/components` não importa Prisma. Arquivo novo até 350 linhas.
- Uma empresa nunca vê dados de outra; o dono da plataforma não vê dados de empresa nenhuma pela tela Plataforma.
- Migration sem perda de dado: nada de `DROP TABLE`/`DROP COLUMN`; usuários atuais viram vínculo `APROVADO` na empresa atual.
- `MAX_ADMINS = 2`; `PRAZO_REMOCAO_DIAS = 7`; `DIAS_PARADO = 30`.
- Textos de tela em português do Brasil; commits em português sem acento, terminando com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Nada de push sem o Gabriel mandar.

---

### Task 1: Schema e migration

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/20261217200000_portaria_compartilhada/migration.sql` (gerada por `prisma migrate dev --create-only`, depois acrescida da cópia de dados)
- Modify: `prisma/seed.ts`

**Produces:** enums `StatusEmpresa { PENDENTE ATIVA RECUSADA }`, `StatusVinculo { PENDENTE APROVADO RECUSADO REMOVIDO SUSPENSO }`, `StatusRemocao { PENDENTE CANCELADA CONCLUIDA }`; models `Vinculo`, `RemocaoAdmin`; `Empresa.status`, `Usuario.dono`, `Usuario.ultimoRegistroEm`, `Usuario.empresaId` opcional.

- [ ] Acrescentar ao schema:

```prisma
model Vinculo {
  id            String        @id @default(cuid())
  usuarioId     String
  usuario       Usuario       @relation(fields: [usuarioId], references: [id])
  empresaId     String
  empresa       Empresa       @relation(fields: [empresaId], references: [id])
  status        StatusVinculo @default(PENDENTE)
  pedidoEm      DateTime      @default(now())
  decididoPorId String?
  decididoPor   String?
  decididoEm    DateTime?

  @@unique([usuarioId, empresaId])
  @@index([empresaId, status])
}

model RemocaoAdmin {
  id          String        @id @default(cuid())
  empresaId   String
  empresa     Empresa       @relation(fields: [empresaId], references: [id])
  alvoId      String
  alvoNome    String
  pedidoPorId String
  pedidoPor   String
  pedidoEm    DateTime      @default(now())
  venceEm     DateTime
  status      StatusRemocao @default(PENDENTE)
  decididoEm  DateTime?

  @@index([empresaId, status])
  @@index([alvoId, status])
}
```

- [ ] Rodar `npx prisma migrate dev --create-only --name portaria_compartilhada` e acrescentar ao SQL gerado:

```sql
-- Usuarios atuais: acesso aprovado na empresa de hoje
INSERT INTO "Vinculo" ("id","usuarioId","empresaId","status","pedidoEm","decididoPor","decididoEm")
SELECT gen_random_uuid()::text, u."id", u."empresaId", 'APROVADO', u."criadoEm", 'Migração', now()
FROM "Usuario" u WHERE u."empresaId" IS NOT NULL;
-- Dono da plataforma
UPDATE "Usuario" SET "dono" = true WHERE "usuario" = 'gabriel';
```

- [ ] Conferir que o SQL não tem `DROP TABLE` nem `DROP COLUMN` (o único `DROP NOT NULL` é o de `Usuario.empresaId`). Aplicar no ramo dev com `npx prisma migrate dev`.
- [ ] `seed.ts`: ao criar o admin, criar também o `Vinculo` `APROVADO` e marcar `dono: true`.
- [ ] Commit.

### Task 2: Regras puras de acesso

**Files:**
- Create: `src/lib/acesso.ts`
- Test: `tests/acesso.test.ts`

**Produces:**
- `MAX_ADMINS`, `PRAZO_REMOCAO_DIAS`, `DIAS_PARADO`
- `venceRemocao(pedidoEm: Date): Date`
- `remocaoVencida(r: { venceEm: Date }, agora: Date): boolean`
- `diasDesde(d: Date | null, agora: Date): number | null`
- `inicioAtividade(ultimoRegistroEm: Date | null, aprovacoes: (Date | null)[]): Date | null`
- `porteiroParado(inicio: Date | null, agora: Date): boolean`
- `podeGanharAdmin(admins: number): boolean` / `podePerderAdmin(admins: number): boolean`
- `slugDe(nome: string): string`
- `validarCadastro(b: unknown, empresasAtivas: string[]): Cadastro` (lança `Error` com mensagem de tela)

- [ ] Escrever os testes: limite de 2 admins e último admin; vencimento exato aos 7 dias; parado aos 30 dias contando da última atividade ou da aprovação; cadastro de escritório com uma empresa ou empresa nova, porteiro com uma ou mais empresas ativas, recusa de empresa inexistente, de porteiro pedindo empresa nova, de usuário/senha inválidos; slug sem acento.
- [ ] Rodar `npm test` e ver falhar; implementar; ver passar.
- [ ] Commit.

### Task 3: Sessão com várias empresas

**Files:**
- Create: `src/lib/acesso-servidor.ts`
- Modify: `src/lib/auth.ts`, `src/types/next-auth.d.ts`, `src/lib/sessao.ts`, `src/lib/pagina.ts`, `src/lib/abas.ts`, `src/lib/rate-limit.ts`

**Consumes:** Task 1 e 2.
**Produces:**
- `carregarAcesso(usuarioId): Promise<Acesso>` com `estado: "OK" | "AGUARDANDO" | "PARADA" | "SEM_ACESSO" | "DESATIVADO"`, `empresas: string[]`; aplica a suspensão por inatividade e conclui remoções vencidas do próprio usuário.
- `suspenderParados(empresaId)`, `concluirRemocoesVencidas(empresaId)`.
- Sessão: `empresas: string[]`, `empresaId` (= primeira), `dono: boolean`.
- `empresaAlvo(eu, valor): string` — confere a empresa pedida contra `eu.empresas` (escritório sempre a sua).
- `ESCRITORIO`, `QUALQUER`, e `abasDe(funcao, dono)`: porteiro só Pátio e Chat e Minha conta; dono ganha Plataforma.
- Login: mensagens de "aguardando aprovação" e "conta parada" (código `PARADA` para a tela oferecer o pedido de novo).
- `TipoTentativa` ganha `CADASTRO` (por IP).

- [ ] Implementar e rodar `npx tsc --noEmit` (as rotas ainda quebradas são corrigidas na Task 4).

### Task 4: Rotas de registro, chat, motorista e telas da equipe

**Files:** todas as rotas em `src/app/api/registros/**`, `src/app/api/chat/route.ts`, `src/app/api/agregados/**`, `src/app/api/empresa/**`, `src/app/api/fotos/**`, `src/lib/registro-servidor.ts`, `src/lib/motorista-servidor.ts`, páginas em `src/app/(equipe)/**` e `src/app/placa/page.tsx`, `src/app/(equipe)/layout.tsx`, `src/components/EquipeProvider.tsx`, `src/components/Menu.tsx`, `src/components/patio/*`, `src/components/entrada/*`, `src/components/chat/*`, `src/lib/chat-tipos.ts`, `src/lib/registro-tipos.ts`.

- [ ] `registroDaEmpresa(id, eu)`: `empresaId in eu.empresas`; porteiro só enxerga registro que não saiu.
- [ ] Histórico (`GET /api/registros` sem `escopo=patio`), Agregados, Empresa, fotos avulsas e `/placa` só para escritório.
- [ ] `POST /api/registros` recebe `empresaId` (conferido por `empresaAlvo`); entrada, saída e retirada atualizam `Usuario.ultimoRegistroEm`.
- [ ] Sugestões e último por placa filtram pelas empresas do usuário (ou pela escolhida no formulário).
- [ ] Chat: lista as mensagens de todas as empresas do usuário, com `empresaId`; envio exige empresa conferida.
- [ ] Motorista: CPF + placa em todas as empresas ativas; regras da empresa do registro.
- [ ] Layout passa `empresas` (id, nome, setores, regras, exigeLiberacao) ao `EquipeProvider`; `useEquipe()` ganha `empresas`, `empresaDe(id)`, `varias`.
- [ ] Pátio: etiqueta da empresa e filtro quando houver mais de uma; cartão mostra "Entrada por".
- [ ] Nova entrada: escolha da empresa quando houver mais de uma; setores da empresa escolhida.
- [ ] Chat: filtro e destino por empresa quando houver mais de uma.
- [ ] `tsc`, lint, testes; commit.

### Task 5: Cadastro, Minha conta e pedido de volta

**Files:**
- Create: `src/app/cadastro/page.tsx`, `src/components/cadastro/FormCadastro.tsx`, `src/app/api/cadastro/route.ts`, `src/app/api/cadastro/reativar/route.ts`, `src/app/(equipe)/conta/page.tsx`, `src/components/conta/MinhaConta.tsx`, `src/app/api/conta/route.ts`
- Modify: `src/app/login/page.tsx`, `src/middleware.ts`

- [ ] `GET /api/cadastro` lista empresas ativas (id, nome). `POST` valida com `validarCadastro`, limita por IP, cria usuário + vínculos `PENDENTE` (empresa nova: `Empresa` `PENDENTE` e usuário `ADMIN`).
- [ ] Login mostra link "Criar conta" e, para conta parada, botão "Pedir liberação de novo" (`POST /api/cadastro/reativar` com usuário e senha: `SUSPENSO` → `PENDENTE`).
- [ ] Minha conta (porteiro): situação em cada empresa e pedido de empresa nova.
- [ ] Commit.

### Task 6: Usuários (admin) e Plataforma (dono)

**Files:**
- Modify: `src/app/api/usuarios/route.ts`, `src/app/api/usuarios/[id]/route.ts`, `src/components/usuarios/GestaoUsuarios.tsx`, `src/components/usuarios/NovoUsuario.tsx`
- Create: `src/app/api/usuarios/pedidos/route.ts`, `src/app/api/usuarios/remocao/route.ts`, `src/components/usuarios/Pedidos.tsx`, `src/components/usuarios/AvisoRemocao.tsx`, `src/app/(equipe)/plataforma/page.tsx`, `src/components/plataforma/Plataforma.tsx`, `src/app/api/plataforma/route.ts`

- [ ] Lista da empresa: usuários com vínculo `APROVADO`/`SUSPENSO`; porteiro com "último registro há N dias".
- [ ] Pedidos: aprovar/recusar vínculos `PENDENTE` da empresa.
- [ ] Porteiro: só "Tirar acesso" (vínculo `REMOVIDO`); nome, senha e conta ficam com ele.
- [ ] Escritório da empresa: como hoje (nome, senha, desativar); virar admin só com vaga.
- [ ] Admin: deixar de ser admin se houver outro; remover o outro só por pedido de 7 dias; aviso com "Cancelar" para o alvo.
- [ ] Plataforma (dono): empresas pendentes (aprovar/recusar); por empresa ativa, nomes de escritório/admin com "Tornar admin" / "Tirar admin" (último recurso, nunca zera admins).
- [ ] Commit.

### Task 7: Verificação

- [ ] `npx tsc --noEmit`, `npm run lint`, `npm test`.
- [ ] Roteiro no localhost: criar Golden de teste pelo cadastro, aprovar como dono; porteiro pede Magna e Golden; cada admin aprova; porteiro registra entrada nas duas e vê só o pátio; admin Magna não vê nada da Golden; remoção de admin em 7 dias (data simulada no banco dev); porteiro parado 31 dias (data simulada) cai em "pedir liberação de novo".
- [ ] Apagar os dados de teste do banco dev.
