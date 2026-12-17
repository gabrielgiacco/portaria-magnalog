import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ESCRITORIO, ErroHttp, exigirSessao, responder } from "@/lib/sessao";
import { CAMPOS_AGREGADO as CAMPOS, lerAgregado } from "@/lib/agregado";

async function doEscritorio(id: string) {
  const u = await exigirSessao(ESCRITORIO);
  const a = await prisma.agregado.findFirst({ where: { id, empresaId: u.empresaId }, select: { id: true } });
  if (!a) throw new ErroHttp(404, "Agregado não encontrado.");
  return a;
}

/**
 * PATCH { ativo } -> bloqueia ou libera de novo.
 * PATCH { placa, motorista, cpf, telefone } -> corrige o cadastro.
 */
export function PATCH(req: Request, { params }: { params: { id: string } }) {
  return responder(async () => {
    const a = await doEscritorio(params.id);
    const b = await req.json().catch(() => ({}));
    if (typeof b?.ativo === "boolean" && Object.keys(b).length === 1) {
      return prisma.agregado.update({ where: { id: a.id }, data: { ativo: b.ativo }, select: CAMPOS });
    }
    const r = lerAgregado(b);
    if (!r.ok) throw new ErroHttp(400, r.erro);
    try {
      return await prisma.agregado.update({ where: { id: a.id }, data: r.dados, select: CAMPOS });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
        throw new ErroHttp(409, `A placa ${r.dados.placa} já está cadastrada como agregado.`);
      }
      throw e;
    }
  });
}

/** DELETE -> apaga o cadastro (os registros de entrada antigos continuam). */
export function DELETE(_req: Request, { params }: { params: { id: string } }) {
  return responder(async () => {
    const a = await doEscritorio(params.id);
    await prisma.agregado.delete({ where: { id: a.id } });
    return { ok: true };
  });
}
