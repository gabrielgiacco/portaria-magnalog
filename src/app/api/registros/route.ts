import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ErroHttp, empresaAlvo, empresasDaConsulta, exigirSessao, responder } from "@/lib/sessao";
import { marcarAtividade } from "@/lib/acesso-servidor";
import { serializar, validarEntrada } from "@/lib/registro-servidor";
import type { EntradaInput } from "@/lib/registro-tipos";

const MAX = 2000;

/**
 * GET /api/registros?escopo=patio        -> quem esta dentro (caminhao ou carreta guardada)
 * GET /api/registros?desde=<ISO>         -> entradas a partir da data (historico; o porteiro nao ve)
 * &empresa=<id> limita a uma das empresas do usuario.
 */
export function GET(req: Request) {
  return responder(async () => {
    const eu = await exigirSessao();
    const q = new URL(req.url).searchParams;
    const where: Prisma.RegistroWhereInput = { empresaId: { in: empresasDaConsulta(eu, q.get("empresa")) } };
    if (q.get("escopo") === "patio") {
      where.status = { not: "SAIU" };
    } else {
      if (eu.funcao === "PORTARIA") throw new ErroHttp(403, "O histórico fica com o escritório.");
      const desde = new Date(q.get("desde") || Date.now() - 30 * 864e5);
      if (isNaN(desde.getTime())) throw new ErroHttp(400, "Data inválida.");
      where.entrada = { gte: desde };
    }
    const lista = await prisma.registro.findMany({ where, orderBy: { entrada: "desc" }, take: MAX });
    return lista.map(serializar);
  });
}

/** Registrar entrada. Idempotente por clientId: reenvio devolve o mesmo registro. */
export function POST(req: Request) {
  return responder(async () => {
    const eu = await exigirSessao();
    const b = (await req.json().catch(() => ({}))) as EntradaInput;
    const clientId = String(b.clientId || "").trim();
    if (!/^[\w-]{8,64}$/.test(clientId)) throw new ErroHttp(400, "Identificador do registro ausente.");

    const ja = await prisma.registro.findUnique({ where: { clientId } });
    if (ja) {
      if (!eu.empresas.includes(ja.empresaId)) throw new ErroHttp(409, "Identificador já usado.");
      return serializar(ja);
    }

    // Porteiro de varias empresas escolhe a do caminhao; escritorio grava na sua
    const empresaId = empresaAlvo(eu, b.empresaId);
    // Dia e hora da entrada sao sempre os do servidor no momento do registro
    const d = validarEntrada({ ...b, entrada: "" });
    const r = await prisma.registro.create({
      data: { ...d, clientId, empresaId, status: "PATIO", regPorId: eu.id, regPor: eu.nome },
    });
    await marcarAtividade(eu.id);
    return serializar(r);
  });
}
