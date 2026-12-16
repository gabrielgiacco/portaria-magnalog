import { prisma } from "@/lib/prisma";
import { ErroHttp, ESCRITORIO, exigirSessao, responder } from "@/lib/sessao";
import { registroDaEmpresa, serializar } from "@/lib/registro-servidor";

type Ctx = { params: { id: string } };

/**
 * Liberar: carimbo digital com nome, horario e observacao. So escritorio/admin.
 * Caminhao no patio (PATIO) -> libera a saida. Carreta guardada (CARRETA) ->
 * libera a retirada, num carimbo proprio, sem apagar o da primeira saida.
 */
export function POST(req: Request, { params }: Ctx) {
  return responder(async () => {
    const eu = await exigirSessao(ESCRITORIO);
    const atual = await registroDaEmpresa(params.id, eu.empresaId);
    const b = await req.json().catch(() => ({}));
    const obs = String(b.obs || "").trim().slice(0, 500) || null;
    const agora = new Date();

    // A condicao de status vai no proprio update: dois cliques ao mesmo tempo nao liberam duas vezes
    let n;
    if (atual.status === "PATIO") {
      n = await prisma.registro.updateMany({
        where: { id: atual.id, status: "PATIO" },
        data: { status: "LIBERADO", libPorId: eu.id, libPor: eu.nome, libEm: agora, libObs: obs },
      });
    } else if (atual.status === "CARRETA") {
      n = await prisma.registro.updateMany({
        where: { id: atual.id, status: "CARRETA" },
        data: { status: "CARRETA_LIBERADA", libRetPorId: eu.id, libRetPor: eu.nome, libRetEm: agora, libRetObs: obs },
      });
    } else {
      throw new ErroHttp(409, atual.status === "SAIU" ? "Esse veículo já saiu." : "Já está liberado.");
    }
    if (!n.count) throw new ErroHttp(409, "Acabou de ser liberado por outra pessoa.");
    return serializar(await prisma.registro.findUniqueOrThrow({ where: { id: atual.id } }));
  });
}

/** Desfazer a liberacao (da saida ou da retirada da carreta), antes de sair. */
export function DELETE(_req: Request, { params }: Ctx) {
  return responder(async () => {
    const eu = await exigirSessao(ESCRITORIO);
    const atual = await registroDaEmpresa(params.id, eu.empresaId);
    let n;
    if (atual.status === "LIBERADO") {
      n = await prisma.registro.updateMany({
        where: { id: atual.id, status: "LIBERADO" },
        data: { status: "PATIO", libPorId: null, libPor: null, libEm: null, libObs: null },
      });
    } else if (atual.status === "CARRETA_LIBERADA") {
      n = await prisma.registro.updateMany({
        where: { id: atual.id, status: "CARRETA_LIBERADA" },
        data: { status: "CARRETA", libRetPorId: null, libRetPor: null, libRetEm: null, libRetObs: null },
      });
    } else {
      throw new ErroHttp(409, "Só dá para desfazer uma liberação de quem ainda está no pátio.");
    }
    if (!n.count) throw new ErroHttp(409, "Saiu enquanto você desfazia a liberação.");
    return serializar(await prisma.registro.findUniqueOrThrow({ where: { id: atual.id } }));
  });
}
