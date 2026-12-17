import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ErroHttp, exigirSessao, responder } from "@/lib/sessao";
import { serializar, validarEntrada } from "@/lib/registro-servidor";
import type { EntradaInput } from "@/lib/registro-tipos";

const MAX = 2000;

/**
 * GET /api/registros?escopo=patio        -> quem esta dentro (caminhao ou carreta guardada)
 * GET /api/registros?desde=<ISO>         -> entradas a partir da data (historico)
 */
export function GET(req: Request) {
  return responder(async () => {
    const eu = await exigirSessao();
    const q = new URL(req.url).searchParams;
    const where: Prisma.RegistroWhereInput = { empresaId: eu.empresaId };
    if (q.get("escopo") === "patio") {
      where.status = { not: "SAIU" };
    } else {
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
      if (ja.empresaId !== eu.empresaId) throw new ErroHttp(409, "Identificador já usado.");
      return serializar(ja);
    }

    // Dia e hora da entrada sao sempre os do servidor no momento do registro
    const d = validarEntrada({ ...b, entrada: "" });
    const r = await prisma.registro.create({
      data: { ...d, clientId, empresaId: eu.empresaId, status: "PATIO", regPorId: eu.id, regPor: eu.nome },
    });
    return serializar(r);
  });
}
