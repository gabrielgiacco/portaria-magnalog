import { prisma } from "@/lib/prisma";
import { ESCRITORIO, exigirSessao, responder } from "@/lib/sessao";

/** Quantos registros de exemplo existem (para mostrar o botao). */
export function GET() {
  return responder(async () => {
    const eu = await exigirSessao(ESCRITORIO);
    return { total: await prisma.registro.count({ where: { empresaId: eu.empresaId, exemplo: true } }) };
  });
}

/** Apaga todos os registros de exemplo da empresa. So escritorio/admin. */
export function DELETE() {
  return responder(async () => {
    const eu = await exigirSessao(ESCRITORIO);
    const r = await prisma.registro.deleteMany({ where: { empresaId: eu.empresaId, exemplo: true } });
    return { apagados: r.count };
  });
}
