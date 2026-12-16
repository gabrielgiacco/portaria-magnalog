-- CreateEnum
CREATE TYPE "Funcao" AS ENUM ('ADMIN', 'ESCRITORIO', 'PORTARIA');

-- CreateEnum
CREATE TYPE "StatusRegistro" AS ENUM ('PATIO', 'LIBERADO', 'SAIU');

-- CreateEnum
CREATE TYPE "Operacao" AS ENUM ('DESCARGA', 'COLETA');

-- CreateEnum
CREATE TYPE "TipoFoto" AS ENUM ('PLACA', 'LACRE', 'DOCUMENTO', 'OUTRA');

-- CreateTable
CREATE TABLE "Empresa" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "exigeLiberacao" BOOLEAN NOT NULL DEFAULT true,
    "setores" TEXT[],
    "regras" TEXT[],
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Empresa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "usuario" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "funcao" "Funcao" NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Registro" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "placa" TEXT NOT NULL,
    "carreta" TEXT,
    "bitrem" TEXT,
    "motorista" TEXT NOT NULL,
    "cpf" TEXT NOT NULL,
    "rg" TEXT,
    "cnh" TEXT,
    "telefone" TEXT,
    "aj1" TEXT,
    "aj1rg" TEXT,
    "aj2" TEXT,
    "aj2rg" TEXT,
    "operacao" "Operacao" NOT NULL,
    "transportadora" TEXT,
    "fornecedor" TEXT,
    "setor" TEXT,
    "doca" TEXT,
    "nf" TEXT,
    "agendamento" TEXT,
    "senha" TEXT,
    "lacres" TEXT,
    "lacresEnt" TEXT,
    "lacresSai" TEXT,
    "obs" TEXT,
    "obsSai" TEXT,
    "status" "StatusRegistro" NOT NULL DEFAULT 'PATIO',
    "entrada" TIMESTAMP(3) NOT NULL,
    "saida" TIMESTAMP(3),
    "libPorId" TEXT,
    "libPor" TEXT,
    "libEm" TIMESTAMP(3),
    "libObs" TEXT,
    "ciencia" TIMESTAMP(3),
    "regPorId" TEXT NOT NULL,
    "regPor" TEXT NOT NULL,
    "saidaPorId" TEXT,
    "saidaPor" TEXT,
    "editadoPor" TEXT,
    "editadoEm" TIMESTAMP(3),
    "previstoId" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Registro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Previsto" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "data" DATE NOT NULL,
    "placa" TEXT NOT NULL,
    "motorista" TEXT NOT NULL,
    "criadoPor" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Previsto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Foto" (
    "id" TEXT NOT NULL,
    "registroId" TEXT NOT NULL,
    "tipo" "TipoFoto" NOT NULL,
    "r2Key" TEXT NOT NULL,
    "clientId" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Foto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PushInscricao" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "endpoint" TEXT NOT NULL,
    "p256dh" TEXT NOT NULL,
    "auth" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PushInscricao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tentativa" (
    "id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "chave" TEXT NOT NULL,
    "ip" TEXT NOT NULL,
    "sucesso" BOOLEAN NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Tentativa_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Empresa_slug_key" ON "Empresa"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_usuario_key" ON "Usuario"("usuario");

-- CreateIndex
CREATE INDEX "Usuario_empresaId_idx" ON "Usuario"("empresaId");

-- CreateIndex
CREATE UNIQUE INDEX "Registro_clientId_key" ON "Registro"("clientId");

-- CreateIndex
CREATE UNIQUE INDEX "Registro_previstoId_key" ON "Registro"("previstoId");

-- CreateIndex
CREATE INDEX "Registro_empresaId_entrada_idx" ON "Registro"("empresaId", "entrada");

-- CreateIndex
CREATE INDEX "Registro_empresaId_status_idx" ON "Registro"("empresaId", "status");

-- CreateIndex
CREATE INDEX "Registro_empresaId_cpf_idx" ON "Registro"("empresaId", "cpf");

-- CreateIndex
CREATE INDEX "Previsto_empresaId_data_idx" ON "Previsto"("empresaId", "data");

-- CreateIndex
CREATE UNIQUE INDEX "Foto_r2Key_key" ON "Foto"("r2Key");

-- CreateIndex
CREATE UNIQUE INDEX "Foto_clientId_key" ON "Foto"("clientId");

-- CreateIndex
CREATE INDEX "Foto_registroId_idx" ON "Foto"("registroId");

-- CreateIndex
CREATE UNIQUE INDEX "PushInscricao_endpoint_key" ON "PushInscricao"("endpoint");

-- CreateIndex
CREATE INDEX "PushInscricao_usuarioId_idx" ON "PushInscricao"("usuarioId");

-- CreateIndex
CREATE INDEX "Tentativa_tipo_chave_criadoEm_idx" ON "Tentativa"("tipo", "chave", "criadoEm");

-- CreateIndex
CREATE INDEX "Tentativa_tipo_ip_criadoEm_idx" ON "Tentativa"("tipo", "ip", "criadoEm");

-- AddForeignKey
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Registro" ADD CONSTRAINT "Registro_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Registro" ADD CONSTRAINT "Registro_previstoId_fkey" FOREIGN KEY ("previstoId") REFERENCES "Previsto"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Previsto" ADD CONSTRAINT "Previsto_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Foto" ADD CONSTRAINT "Foto_registroId_fkey" FOREIGN KEY ("registroId") REFERENCES "Registro"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PushInscricao" ADD CONSTRAINT "PushInscricao_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
