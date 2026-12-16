import { prisma } from "@/lib/prisma";
import { ErroHttp, exigirSessao, responder } from "@/lib/sessao";
import { dataInformada, registroDaEmpresa, serializar } from "@/lib/registro-servidor";
import { podeSair } from "@/lib/registro-tipos";

type Ctx = { params: { id: string } };

/** Registrar a saida. Se a empresa exige liberacao, so depois do carimbo do escritorio. */
export function POST(req: Request, { params }: Ctx) {
  return responder(async () => {
    const eu = await exigirSessao();
    const atual = await registroDaEmpresa(params.id, eu.empresaId);
    if (atual.status === "SAIU") throw new ErroHttp(409, "A saída desse veículo já foi registrada.");
    const empresa = await prisma.empresa.findUniqueOrThrow({ where: { id: eu.empresaId }, select: { exigeLiberacao: true } });
    if (!podeSair(atual, empresa.exigeLiberacao)) throw new ErroHttp(409, "A saída ainda não foi liberada pelo escritório.");

    const b = await req.json().catch(() => ({}));
    const saida = dataInformada(b.saida, "Horário de saída");
    if (saida < atual.entrada) throw new ErroHttp(400, "A saída não pode ser antes da entrada.");
    // Status exigido no proprio update: liberacao desfeita no meio do caminho nao deixa sair
    const n = await prisma.registro.updateMany({
      where: { id: atual.id, status: empresa.exigeLiberacao ? "LIBERADO" : { in: ["PATIO", "LIBERADO"] } },
      data: {
        status: "SAIU",
        saida,
        lacresSai: String(b.lacresSai || "").trim().slice(0, 200) || null,
        obsSai: String(b.obsSai || "").trim().slice(0, 500) || null,
        saidaPorId: eu.id,
        saidaPor: eu.nome,
      },
    });
    if (!n.count) throw new ErroHttp(409, "A situação do veículo mudou agora há pouco. Atualize o pátio.");
    return serializar(await prisma.registro.findUniqueOrThrow({ where: { id: atual.id } }));
  });
}
