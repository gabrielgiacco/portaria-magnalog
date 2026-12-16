import { PrismaClient } from "@prisma/client";

// Reaproveita o cliente entre recargas do `next dev`; sem isto cada recarga
// abre um pool novo e a Neon derruba conexoes.
const g = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = g.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") g.prisma = prisma;
