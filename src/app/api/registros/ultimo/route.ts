import { prisma } from "@/lib/prisma";
import { exigirSessao, responder } from "@/lib/sessao";
import { placaN, placaValida } from "@/lib/placa";
import { CAMPOS_AGREGADO } from "@/lib/agregado";
import { montarDadosPlaca } from "@/lib/placa-conhecida";
import type { DadosPlaca } from "@/lib/placa-conhecida";

const VAZIO: DadosPlaca = { veiculo: null, motoristas: [], agregado: null };

/**
 * GET /api/registros/ultimo?placa=ABC1D23 -> motoristas que ja entraram com
 * essa placa, o veiculo da ultima entrada e o cadastro de agregado dela.
 */
export function GET(req: Request) {
  return responder(async () => {
    const eu = await exigirSessao();
    const placa = placaN(new URL(req.url).searchParams.get("placa"));
    if (!placaValida(placa)) return VAZIO;
    const [regs, agregado] = await Promise.all([
      prisma.registro.findMany({
        where: { empresaId: eu.empresaId, placa },
        orderBy: { entrada: "desc" },
        take: 300,
        select: {
          entrada: true, motorista: true, cpf: true, rg: true, cnh: true, telefone: true,
          carreta: true, bitrem: true, transportadora: true,
        },
      }),
      prisma.agregado.findUnique({
        where: { empresaId_placa: { empresaId: eu.empresaId, placa } },
        select: CAMPOS_AGREGADO,
      }),
    ]);
    return montarDadosPlaca(regs, agregado);
  });
}
