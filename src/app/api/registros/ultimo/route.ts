import { prisma } from "@/lib/prisma";
import { exigirSessao, responder } from "@/lib/sessao";
import { placaN, placaValida } from "@/lib/placa";
import { CAMPOS_AGREGADO } from "@/lib/agregado";

/**
 * GET /api/registros/ultimo?placa=ABC1D23 -> dados da ultima entrada dessa
 * placa (para "Preencher") e o cadastro de agregado dela, se houver.
 */
export function GET(req: Request) {
  return responder(async () => {
    const eu = await exigirSessao();
    const placa = placaN(new URL(req.url).searchParams.get("placa"));
    if (!placaValida(placa)) return { ultimo: null, agregado: null };
    const [r, agregado] = await Promise.all([
      prisma.registro.findFirst({
        where: { empresaId: eu.empresaId, placa },
        orderBy: { entrada: "desc" },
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
    return { ultimo: r ? { ...r, entrada: r.entrada.toISOString() } : null, agregado };
  });
}
