import { prisma } from "@/lib/prisma";
import { ErroHttp, exigirSessao, responder } from "@/lib/sessao";

/** POST { vinculoId, aprovar } -> admin aprova ou recusa quem pediu acesso a empresa dele. */
export function POST(req: Request) {
  return responder(async () => {
    const eu = await exigirSessao(["ADMIN"]);
    const b = await req.json().catch(() => ({}));
    const v = await prisma.vinculo.findFirst({
      where: { id: String(b.vinculoId || ""), empresaId: eu.empresaId, status: "PENDENTE" },
      include: { usuario: { select: { funcao: true } } },
    });
    if (!v) throw new ErroHttp(404, "Pedido não encontrado. Atualize a página.");
    // Admin de empresa nova so entra pelo dono da plataforma
    if (b.aprovar && v.usuario.funcao === "ADMIN") throw new ErroHttp(403, "Esse pedido é de administrador: fale com o dono da plataforma.");
    await prisma.vinculo.update({
      where: { id: v.id },
      data: { status: b.aprovar ? "APROVADO" : "RECUSADO", decididoPorId: eu.id, decididoPor: eu.nome, decididoEm: new Date() },
    });
    return { ok: true };
  });
}
