import { prisma } from "@/lib/prisma";
import { ErroHttp, exigirDono, responder } from "@/lib/sessao";
import { podeGanharAdmin, podePerderAdmin } from "@/lib/acesso";
import { contarAdmins } from "@/lib/usuarios-servidor";
import type { RespostaPlataforma } from "@/lib/usuarios";

export const dynamic = "force-dynamic";

/**
 * GET /api/plataforma (so o dono) -> empresas pedidas e, das ativas, so os
 * nomes de quem e do escritorio. Nenhum registro, patio ou historico.
 */
export function GET() {
  return responder(async () => {
    await exigirDono();
    const [pedidas, ativas] = await Promise.all([
      prisma.empresa.findMany({
        where: { status: "PENDENTE" },
        orderBy: { criadoEm: "asc" },
        include: { vinculos: { take: 1, orderBy: { pedidoEm: "asc" }, include: { usuario: { select: { nome: true, usuario: true } } } } },
      }),
      prisma.empresa.findMany({
        where: { status: "ATIVA" },
        orderBy: { nome: "asc" },
        include: {
          vinculos: {
            where: { status: "APROVADO", usuario: { ativo: true, funcao: { in: ["ADMIN", "ESCRITORIO"] } } },
            include: { usuario: { select: { id: true, nome: true, funcao: true } } },
          },
        },
      }),
    ]);
    const r: RespostaPlataforma = {
      pedidas: pedidas.map((e) => ({ id: e.id, nome: e.nome, pedidaEm: e.criadoEm.toISOString(), quem: e.vinculos[0]?.usuario ?? null })),
      ativas: ativas.map((e) => ({
        id: e.id,
        nome: e.nome,
        pessoas: e.vinculos.map((v) => v.usuario).sort((a, b) => a.funcao.localeCompare(b.funcao) || a.nome.localeCompare(b.nome)),
      })),
    };
    return r;
  });
}

/**
 * POST { acao, empresaId, usuarioId? }
 * - aprovar / recusar: empresa pedida no cadastro (quem pediu vira o admin)
 * - tornarAdmin / tirarAdmin: ultimo recurso quando os admins sairam; respeita
 *   o limite de 2 e nunca deixa a empresa sem admin
 */
export function POST(req: Request) {
  return responder(async () => {
    const eu = await exigirDono();
    const b = await req.json().catch(() => ({}));
    const empresaId = String(b.empresaId || "");
    const decisao = { decididoPorId: eu.id, decididoPor: eu.nome, decididoEm: new Date() };

    if (b.acao === "aprovar" || b.acao === "recusar") {
      const e = await prisma.empresa.findFirst({ where: { id: empresaId, status: "PENDENTE" } });
      if (!e) throw new ErroHttp(404, "Pedido não encontrado. Atualize a página.");
      const aprovar = b.acao === "aprovar";
      await prisma.$transaction([
        prisma.empresa.update({ where: { id: e.id }, data: { status: aprovar ? "ATIVA" : "RECUSADA" } }),
        prisma.vinculo.updateMany({ where: { empresaId: e.id, status: "PENDENTE" }, data: { status: aprovar ? "APROVADO" : "RECUSADO", ...decisao } }),
      ]);
      return { ok: true };
    }

    if (b.acao === "tornarAdmin" || b.acao === "tirarAdmin") {
      const v = await prisma.vinculo.findFirst({
        where: { empresaId, usuarioId: String(b.usuarioId || ""), status: "APROVADO", empresa: { status: "ATIVA" } },
        include: { usuario: true },
      });
      if (!v || v.usuario.funcao === "PORTARIA") throw new ErroHttp(404, "Pessoa não encontrada nessa empresa.");
      const admins = await contarAdmins(empresaId);
      if (b.acao === "tornarAdmin") {
        if (v.usuario.funcao === "ADMIN") throw new ErroHttp(409, "Já é administrador.");
        if (!podeGanharAdmin(admins)) throw new ErroHttp(409, "A empresa já tem 2 administradores: tire um antes.");
        await prisma.usuario.update({ where: { id: v.usuarioId }, data: { funcao: "ADMIN" } });
      } else {
        if (v.usuario.funcao !== "ADMIN") throw new ErroHttp(409, "Não é administrador.");
        if (!podePerderAdmin(admins)) throw new ErroHttp(409, "A empresa ficaria sem administrador: escolha outro antes.");
        await prisma.usuario.update({ where: { id: v.usuarioId }, data: { funcao: "ESCRITORIO" } });
        // O pedido de remocao contra ele, se havia, perde o sentido
        await prisma.remocaoAdmin.updateMany({ where: { alvoId: v.usuarioId, status: "PENDENTE" }, data: { status: "CANCELADA", decididoEm: new Date() } });
      }
      return { ok: true };
    }
    throw new ErroHttp(400, "Ação inválida.");
  });
}
