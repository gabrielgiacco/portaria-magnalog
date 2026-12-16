import { prisma } from "@/lib/prisma";
import { ErroHttp, ESCRITORIO, exigirSessao, responder } from "@/lib/sessao";
import { registroDaEmpresa, serializar } from "@/lib/registro-servidor";

type Ctx = { params: { id: string } };

/** Liberar a saida: carimbo digital com nome, horario e observacao. So escritorio/admin. */
export function POST(req: Request, { params }: Ctx) {
  return responder(async () => {
    const eu = await exigirSessao(ESCRITORIO);
    const atual = await registroDaEmpresa(params.id, eu.empresaId);
    if (atual.status !== "PATIO") throw new ErroHttp(409, atual.status === "LIBERADO" ? "Esse veículo já foi liberado." : "Esse veículo já saiu.");
    const b = await req.json().catch(() => ({}));
    const libObs = String(b.obs || "").trim().slice(0, 500) || null;
    // A condicao de status vai no proprio update: dois cliques ao mesmo tempo nao liberam duas vezes
    const n = await prisma.registro.updateMany({
      where: { id: atual.id, status: "PATIO" },
      data: { status: "LIBERADO", libPorId: eu.id, libPor: eu.nome, libEm: new Date(), libObs },
    });
    if (!n.count) throw new ErroHttp(409, "Esse veículo acabou de ser liberado por outra pessoa.");
    return serializar(await prisma.registro.findUniqueOrThrow({ where: { id: atual.id } }));
  });
}

/** Desfazer a liberacao (antes da saida). */
export function DELETE(_req: Request, { params }: Ctx) {
  return responder(async () => {
    const eu = await exigirSessao(ESCRITORIO);
    const atual = await registroDaEmpresa(params.id, eu.empresaId);
    if (atual.status !== "LIBERADO") throw new ErroHttp(409, "Só dá para desfazer a liberação de quem ainda está no pátio.");
    const n = await prisma.registro.updateMany({
      where: { id: atual.id, status: "LIBERADO" },
      data: { status: "PATIO", libPorId: null, libPor: null, libEm: null, libObs: null },
    });
    if (!n.count) throw new ErroHttp(409, "O veículo saiu enquanto você desfazia a liberação.");
    return serializar(await prisma.registro.findUniqueOrThrow({ where: { id: atual.id } }));
  });
}
