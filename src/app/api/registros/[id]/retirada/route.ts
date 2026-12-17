import { prisma } from "@/lib/prisma";
import { ErroHttp, exigirSessao, responder } from "@/lib/sessao";
import { marcarAtividade } from "@/lib/acesso-servidor";
import { dataInformada, registroDaEmpresa, serializar } from "@/lib/registro-servidor";
import { placaN, placaValida } from "@/lib/placa";
import { podeRetirar, type RetiradaInput } from "@/lib/registro-tipos";

type Ctx = { params: { id: string } };

/**
 * Retirada da carreta que ficou guardada: placa do cavalo que veio buscar e
 * o motorista (pode ser outro caminhao e outra pessoa). Exige nova liberacao
 * do escritorio quando a empresa exige liberacao. Fecha o registro (SAIU).
 */
export function POST(req: Request, { params }: Ctx) {
  return responder(async () => {
    const eu = await exigirSessao();
    const atual = await registroDaEmpresa(params.id, eu);
    if (atual.status !== "CARRETA" && atual.status !== "CARRETA_LIBERADA") throw new ErroHttp(409, "Não há carreta guardada nesse registro.");
    const empresa = await prisma.empresa.findUniqueOrThrow({ where: { id: atual.empresaId }, select: { exigeLiberacao: true } });
    if (!podeRetirar(atual, empresa.exigeLiberacao)) throw new ErroHttp(409, "A retirada da carreta ainda não foi liberada pelo escritório.");

    const b = (await req.json().catch(() => ({}))) as RetiradaInput;
    const cavalo = placaN(b.cavalo);
    const motorista = String(b.motorista || "").trim().slice(0, 200);
    if (!placaValida(cavalo)) throw new ErroHttp(400, "Informe a placa do cavalo que veio buscar (ex.: ABC1D23).");
    if (motorista.length < 3) throw new ErroHttp(400, "Informe o nome do motorista que veio buscar.");
    const quando = dataInformada(b.saida, "Horário da retirada");
    if (atual.saida && quando < atual.saida) throw new ErroHttp(400, "A retirada não pode ser antes da saída do cavalo.");

    const n = await prisma.registro.updateMany({
      where: { id: atual.id, status: empresa.exigeLiberacao ? "CARRETA_LIBERADA" : { in: ["CARRETA", "CARRETA_LIBERADA"] } },
      data: {
        status: "SAIU",
        retiradaEm: quando,
        retiradaCavalo: cavalo,
        retiradaMotorista: motorista,
        retiradaLacres: String(b.lacres || "").trim().slice(0, 200) || null,
        retiradaObs: String(b.obs || "").trim().slice(0, 500) || null,
        retiradaPorId: eu.id,
        retiradaPor: eu.nome,
      },
    });
    if (!n.count) throw new ErroHttp(409, "A situação da carreta mudou agora há pouco. Atualize o pátio.");
    await marcarAtividade(eu.id);
    return serializar(await prisma.registro.findUniqueOrThrow({ where: { id: atual.id } }));
  });
}
