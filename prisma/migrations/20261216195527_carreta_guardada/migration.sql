-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "StatusRegistro" ADD VALUE 'CARRETA';
ALTER TYPE "StatusRegistro" ADD VALUE 'CARRETA_LIBERADA';

-- AlterTable
ALTER TABLE "Registro" ADD COLUMN     "bitremFicou" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "carretaFicou" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "libRetEm" TIMESTAMP(3),
ADD COLUMN     "libRetObs" TEXT,
ADD COLUMN     "libRetPor" TEXT,
ADD COLUMN     "libRetPorId" TEXT,
ADD COLUMN     "retiradaCavalo" TEXT,
ADD COLUMN     "retiradaEm" TIMESTAMP(3),
ADD COLUMN     "retiradaLacres" TEXT,
ADD COLUMN     "retiradaMotorista" TEXT,
ADD COLUMN     "retiradaObs" TEXT,
ADD COLUMN     "retiradaPor" TEXT,
ADD COLUMN     "retiradaPorId" TEXT;
