import { prisma } from "@/lib/prisma";
import { exigirSessao, responder } from "@/lib/sessao";
import { placaN, placaValida } from "@/lib/placa";

/** GET /api/registros/ultimo?placa=ABC1D23 -> dados da ultima entrada dessa placa, para "Preencher". */
export function GET(req: Request) {
  return responder(async () => {
    const eu = await exigirSessao();
    const placa = placaN(new URL(req.url).searchParams.get("placa"));
    if (!placaValida(placa)) return { ultimo: null };
    const r = await prisma.registro.findFirst({
      where: { empresaId: eu.empresaId, placa },
      orderBy: { entrada: "desc" },
      select: {
        entrada: true, motorista: true, cpf: true, rg: true, cnh: true, telefone: true,
        carreta: true, bitrem: true, transportadora: true,
      },
    });
    return { ultimo: r ? { ...r, entrada: r.entrada.toISOString() } : null };
  });
}
