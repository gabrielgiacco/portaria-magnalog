import bcrypt from "bcryptjs";
import type { Funcao, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ErroHttp, exigirSessao, responder } from "@/lib/sessao";
import { podeGanharAdmin, podePerderAdmin } from "@/lib/acesso";
import { contarAdmins, membroDaEmpresa } from "@/lib/usuarios-servidor";
import { CAMPOS_USUARIO, FUNCOES, SENHA_MIN } from "@/lib/usuarios";

/**
 * Admin cuida da equipe da empresa dele. Sem exclusao: o nome de quem
 * registrou continua valendo no historico.
 * - Porteiro: a conta e dele (pode atender outras empresas). Aqui so se tira
 *   ou devolve o acesso a esta empresa: { acesso: "remover" | "aprovar" }.
 * - Escritorio: nome, senha, funcao e desativar, como sempre.
 * - O outro admin: nada direto; so pelo pedido de remocao de 7 dias.
 * - Voce mesmo: nome, senha e deixar de ser admin (se houver outro).
 */
export function PATCH(req: Request, { params }: { params: { id: string } }) {
  return responder(async () => {
    const eu = await exigirSessao(["ADMIN"]);
    const v = await membroDaEmpresa(params.id, eu);
    const alvo = v.usuario;
    const eh = alvo.id === eu.id;
    const b = await req.json().catch(() => ({}));
    const decisao = { decididoPorId: eu.id, decididoPor: eu.nome, decididoEm: new Date() };

    if (alvo.funcao === "PORTARIA" && !eh) {
      if (b.acesso === "remover") {
        await prisma.vinculo.update({ where: { id: v.id }, data: { status: "REMOVIDO", ...decisao } });
        return { ok: true };
      }
      if (b.acesso === "aprovar" && v.status === "SUSPENSO") {
        await prisma.vinculo.update({ where: { id: v.id }, data: { status: "APROVADO", ...decisao } });
        return { ok: true };
      }
      throw new ErroHttp(403, "A conta do porteiro é dele. Aqui você só tira ou devolve o acesso à sua empresa.");
    }
    if (alvo.funcao === "ADMIN" && !eh) {
      throw new ErroHttp(403, "Para tirar o outro administrador, use “Pedir remoção”: vale sozinho em 7 dias se ele não cancelar.");
    }

    const data: Prisma.UsuarioUpdateInput = {};
    if (b.nome !== undefined) {
      const nome = String(b.nome).trim();
      if (nome.length < 2) throw new ErroHttp(400, "Informe o nome.");
      data.nome = nome;
    }
    if (b.senha !== undefined) {
      const senha = String(b.senha);
      if (senha.length < SENHA_MIN) throw new ErroHttp(400, `A senha precisa de pelo menos ${SENHA_MIN} caracteres.`);
      data.senhaHash = await bcrypt.hash(senha, 12);
    }
    if (b.funcao !== undefined && b.funcao !== alvo.funcao) {
      const funcao = b.funcao as Funcao;
      if (!FUNCOES.includes(funcao)) throw new ErroHttp(400, "Função inválida.");
      const admins = await contarAdmins(eu.empresaId);
      if (funcao === "ADMIN" && !podeGanharAdmin(admins)) throw new ErroHttp(409, "A empresa já tem 2 administradores.");
      if (alvo.funcao === "ADMIN" && !podePerderAdmin(admins)) {
        throw new ErroHttp(409, "A empresa precisa de um administrador. Escolha outro antes de deixar de ser.");
      }
      data.funcao = funcao;
    }
    if (b.ativo !== undefined) {
      if (eh && !b.ativo) throw new ErroHttp(400, "Você não pode desativar a sua própria conta.");
      data.ativo = !!b.ativo;
    }

    return prisma.usuario.update({ where: { id: alvo.id }, data, select: CAMPOS_USUARIO });
  });
}

/**
 * Excluir a conta (contas de teste, quem nunca devia ter entrado). Os nomes
 * ja gravados nos registros e no chat continuam: sao texto, nao dependem da
 * conta. O outro admin sai pelo pedido de 7 dias; porteiro que tambem atende
 * outra empresa so perde o acesso a esta.
 */
export function DELETE(_req: Request, { params }: { params: { id: string } }) {
  return responder(async () => {
    const eu = await exigirSessao(["ADMIN"]);
    const { usuario: alvo } = await membroDaEmpresa(params.id, eu);
    if (alvo.id === eu.id) throw new ErroHttp(400, "Você não pode excluir a sua própria conta.");
    if (alvo.funcao === "ADMIN" || alvo.dono) {
      throw new ErroHttp(403, "Para tirar o outro administrador, use “Pedir remoção”: vale sozinho em 7 dias se ele não cancelar.");
    }
    const outras = await prisma.vinculo.count({
      where: { usuarioId: alvo.id, empresaId: { not: eu.empresaId }, status: { in: ["APROVADO", "SUSPENSO", "PENDENTE"] } },
    });
    if (outras) throw new ErroHttp(409, `${alvo.nome} também atende outra empresa. Use “Tirar acesso”: a conta é dele.`);
    // Inscricoes de aviso saem junto (cascade); os vinculos precisam sair antes
    await prisma.$transaction([prisma.vinculo.deleteMany({ where: { usuarioId: alvo.id } }), prisma.usuario.delete({ where: { id: alvo.id } })]);
    return { ok: true };
  });
}
