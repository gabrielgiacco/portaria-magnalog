import bcrypt from "bcryptjs";
import type { Funcao, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ErroHttp, exigirSessao, responder } from "@/lib/sessao";
import { CAMPOS_USUARIO, FUNCOES, SENHA_MIN } from "@/lib/usuarios";

// Admin desativa, reativa, troca senha, nome ou funcao. Sem exclusao: o nome
// de quem registrou continua valendo no historico.
export function PATCH(req: Request, { params }: { params: { id: string } }) {
  return responder(async () => {
    const eu = await exigirSessao(["ADMIN"]);
    const alvo = await prisma.usuario.findFirst({ where: { id: params.id, empresaId: eu.empresaId } });
    if (!alvo) throw new ErroHttp(404, "Usuário não encontrado.");

    const b = await req.json().catch(() => ({}));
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
    if (b.funcao !== undefined) {
      if (!FUNCOES.includes(b.funcao as Funcao)) throw new ErroHttp(400, "Função inválida.");
      if (alvo.id === eu.id && b.funcao !== "ADMIN") throw new ErroHttp(400, "Você não pode tirar o seu próprio acesso de administrador.");
      data.funcao = b.funcao as Funcao;
    }
    if (b.ativo !== undefined) {
      if (alvo.id === eu.id && !b.ativo) throw new ErroHttp(400, "Você não pode desativar a sua própria conta.");
      data.ativo = !!b.ativo;
    }

    return prisma.usuario.update({
      where: { id: alvo.id },
      data,
      select: CAMPOS_USUARIO,
    });
  });
}
