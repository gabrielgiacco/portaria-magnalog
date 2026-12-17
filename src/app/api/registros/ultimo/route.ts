import { prisma } from "@/lib/prisma";
import { empresasDaConsulta, exigirSessao, responder } from "@/lib/sessao";
import { placaN, placaValida } from "@/lib/placa";
import { CAMPOS_AGREGADO } from "@/lib/agregado";
import { montarDadosPlaca } from "@/lib/placa-conhecida";
import type { DadosPlaca } from "@/lib/placa-conhecida";

const VAZIO: DadosPlaca = { veiculo: null, motoristas: [], agregado: null };

/**
 * GET /api/registros/ultimo?placa=ABC1D23 -> motoristas que ja entraram com
 * essa placa, o veiculo da ultima entrada e o cadastro de agregado dela.
 * &empresa=<id>: so na empresa escolhida no formulario.
 */
export function GET(req: Request) {
  return responder(async () => {
    const eu = await exigirSessao();
    const q = new URL(req.url).searchParams;
    const placa = placaN(q.get("placa"));
    if (!placaValida(placa)) return VAZIO;
    const empresaId = { in: empresasDaConsulta(eu, q.get("empresa")) };
    const [regs, agregado] = await Promise.all([
      prisma.registro.findMany({
        where: { empresaId, placa },
        orderBy: { entrada: "desc" },
        take: 300,
        select: {
          entrada: true, motorista: true, cpf: true, rg: true, cnh: true, telefone: true,
          carreta: true, bitrem: true, transportadora: true,
        },
      }),
      prisma.agregado.findFirst({
        where: { empresaId, placa },
        select: CAMPOS_AGREGADO,
      }),
    ]);
    return montarDadosPlaca(regs, agregado);
  });
}
