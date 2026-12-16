import { prisma } from "@/lib/prisma";
import { ErroHttp, responder } from "@/lib/sessao";
import { consultarMotorista } from "@/lib/motorista-servidor";

/**
 * POST { cpf, placa, id, empresa? } -> motorista confirma que leu as regras.
 * Refaz a consulta por CPF + placa: so marca um registro que e dele.
 */
export function POST(req: Request) {
  return responder(async () => {
    const b = await req.json().catch(() => ({}));
    const c = await consultarMotorista(req, b);
    const r = c.registros.find((x) => x.id === b.id);
    if (!r) throw new ErroHttp(404, "Registro não encontrado.");
    if (!r.ciencia) await prisma.registro.update({ where: { id: r.id }, data: { ciencia: new Date() } });
    return consultarMotorista(req, b);
  });
}
