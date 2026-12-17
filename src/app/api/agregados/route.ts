import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ESCRITORIO, ErroHttp, exigirSessao, responder } from "@/lib/sessao";
import { CAMPOS_AGREGADO, lerAgregado } from "@/lib/agregado";

export const dynamic = "force-dynamic";

/** GET /api/agregados -> lista toda (escritorio; a portaria ve o aviso na Entrada). */
export function GET() {
  return responder(async () => {
    const u = await exigirSessao(ESCRITORIO);
    return prisma.agregado.findMany({
      where: { empresaId: u.empresaId },
      orderBy: [{ ativo: "desc" }, { motorista: "asc" }],
      select: CAMPOS_AGREGADO,
    });
  });
}

/** POST /api/agregados { placa, motorista, cpf, telefone } -> so escritorio. */
export function POST(req: Request) {
  return responder(async () => {
    const u = await exigirSessao(ESCRITORIO);
    const r = lerAgregado(await req.json().catch(() => null));
    if (!r.ok) throw new ErroHttp(400, r.erro);
    try {
      return await prisma.agregado.create({
        data: { ...r.dados, empresaId: u.empresaId, criadoPor: u.nome },
        select: CAMPOS_AGREGADO,
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
        throw new ErroHttp(409, `A placa ${r.dados.placa} já está cadastrada como agregado.`);
      }
      throw e;
    }
  });
}
