-- CreateEnum
CREATE TYPE "StatusEmpresa" AS ENUM ('PENDENTE', 'ATIVA', 'RECUSADA');

-- CreateEnum
CREATE TYPE "StatusVinculo" AS ENUM ('PENDENTE', 'APROVADO', 'RECUSADO', 'REMOVIDO', 'SUSPENSO');

-- CreateEnum
CREATE TYPE "StatusRemocao" AS ENUM ('PENDENTE', 'CANCELADA', 'CONCLUIDA');

-- DropForeignKey
ALTER TABLE "Usuario" DROP CONSTRAINT "Usuario_empresaId_fkey";

-- AlterTable
ALTER TABLE "Empresa" ADD COLUMN     "status" "StatusEmpresa" NOT NULL DEFAULT 'ATIVA';

-- AlterTable
ALTER TABLE "Usuario" ADD COLUMN     "dono" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "ultimoRegistroEm" TIMESTAMP(3),
ALTER COLUMN "empresaId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "Vinculo" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "status" "StatusVinculo" NOT NULL DEFAULT 'PENDENTE',
    "pedidoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "decididoPorId" TEXT,
    "decididoPor" TEXT,
    "decididoEm" TIMESTAMP(3),

    CONSTRAINT "Vinculo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RemocaoAdmin" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "alvoId" TEXT NOT NULL,
    "alvoNome" TEXT NOT NULL,
    "pedidoPorId" TEXT NOT NULL,
    "pedidoPor" TEXT NOT NULL,
    "pedidoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "venceEm" TIMESTAMP(3) NOT NULL,
    "status" "StatusRemocao" NOT NULL DEFAULT 'PENDENTE',
    "decididoEm" TIMESTAMP(3),

    CONSTRAINT "RemocaoAdmin_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Vinculo_empresaId_status_idx" ON "Vinculo"("empresaId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Vinculo_usuarioId_empresaId_key" ON "Vinculo"("usuarioId", "empresaId");

-- CreateIndex
CREATE INDEX "RemocaoAdmin_empresaId_status_idx" ON "RemocaoAdmin"("empresaId", "status");

-- CreateIndex
CREATE INDEX "RemocaoAdmin_alvoId_status_idx" ON "RemocaoAdmin"("alvoId", "status");

-- AddForeignKey
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vinculo" ADD CONSTRAINT "Vinculo_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vinculo" ADD CONSTRAINT "Vinculo_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RemocaoAdmin" ADD CONSTRAINT "RemocaoAdmin_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Usuarios de hoje: acesso aprovado na empresa em que ja estao
INSERT INTO "Vinculo" ("id", "usuarioId", "empresaId", "status", "pedidoEm", "decididoPor", "decididoEm")
SELECT gen_random_uuid()::text, u."id", u."empresaId", 'APROVADO', u."criadoEm", 'Migração', now()
FROM "Usuario" u
WHERE u."empresaId" IS NOT NULL;

-- Dono da plataforma (aprova empresas novas; nao ve dados delas)
UPDATE "Usuario" SET "dono" = true WHERE "usuario" = 'gabriel';
