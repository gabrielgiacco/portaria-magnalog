import { prisma } from "@/lib/prisma";
import { ErroHttp, exigirSessao, responder } from "@/lib/sessao";
import { venceRemocao } from "@/lib/acesso";
import { membroDaEmpresa } from "@/lib/usuarios-servidor";

/**
 * POST { alvoId } -> um admin pede para tirar o outro. Vale sozinho em 7
 * dias; ate la o alvo ve o aviso e pode cancelar (se saiu da empresa, nao
 * cancela e sai).
 */
export function POST(req: Request) {
  return responder(async () => {
    const eu = await exigirSessao(["ADMIN"]);
    const b = await req.json().catch(() => ({}));
    const v = await membroDaEmpresa(String(b.alvoId || ""), eu);
    if (v.usuario.id === eu.id) throw new ErroHttp(400, "Para deixar de ser administrador, troque a sua função.");
    if (v.usuario.funcao !== "ADMIN" || v.status !== "APROVADO") throw new ErroHttp(400, "Só o outro administrador sai por pedido de remoção.");
    const ja = await prisma.remocaoAdmin.findFirst({ where: { alvoId: v.usuario.id, empresaId: eu.empresaId, status: "PENDENTE" } });
    if (ja) throw new ErroHttp(409, "Já existe um pedido de remoção em andamento.");
    const agora = new Date();
    await prisma.remocaoAdmin.create({
      data: {
        empresaId: eu.empresaId,
        alvoId: v.usuario.id,
        alvoNome: v.usuario.nome,
        pedidoPorId: eu.id,
        pedidoPor: eu.nome,
        pedidoEm: agora,
        venceEm: venceRemocao(agora),
      },
    });
    return { ok: true };
  });
}

/** DELETE { id } -> o alvo cancela o pedido contra ele, ou quem pediu desiste. */
export function DELETE(req: Request) {
  return responder(async () => {
    const eu = await exigirSessao(["ADMIN"]);
    const b = await req.json().catch(() => ({}));
    const r = await prisma.remocaoAdmin.findFirst({
      where: { id: String(b.id || ""), empresaId: eu.empresaId, status: "PENDENTE", OR: [{ alvoId: eu.id }, { pedidoPorId: eu.id }] },
    });
    if (!r) throw new ErroHttp(404, "Pedido não encontrado.");
    await prisma.remocaoAdmin.update({ where: { id: r.id }, data: { status: "CANCELADA", decididoEm: new Date() } });
    return { ok: true };
  });
}
