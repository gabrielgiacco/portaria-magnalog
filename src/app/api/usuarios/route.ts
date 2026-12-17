import bcrypt from "bcryptjs";
import type { Funcao } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ErroHttp, exigirSessao, responder } from "@/lib/sessao";
import { podeGanharAdmin } from "@/lib/acesso";
import { contarAdmins, equipeDaEmpresa } from "@/lib/usuarios-servidor";
import { CAMPOS_USUARIO as CAMPOS, FUNCOES, SENHA_MIN, USUARIO_RE } from "@/lib/usuarios";

export const dynamic = "force-dynamic";

/** GET /api/usuarios -> equipe da empresa, pedidos de acesso e numero de admins. */
export function GET() {
  return responder(async () => {
    const eu = await exigirSessao(["ADMIN"]);
    return equipeDaEmpresa(eu.empresaId);
  });
}

/** POST /api/usuarios -> admin cria a conta ja aprovada na empresa dele. */
export function POST(req: Request) {
  return responder(async () => {
    const eu = await exigirSessao(["ADMIN"]);
    const b = await req.json().catch(() => ({}));
    const nome = String(b.nome || "").trim();
    const usuario = String(b.usuario || "").trim().toLowerCase();
    const senha = String(b.senha || "");
    const funcao = b.funcao as Funcao;

    if (nome.length < 2) throw new ErroHttp(400, "Informe o nome.");
    if (!USUARIO_RE.test(usuario)) throw new ErroHttp(400, "Usuário: 3 a 30 caracteres, só letras minúsculas, números, ponto, hífen ou _.");
    if (senha.length < SENHA_MIN) throw new ErroHttp(400, `A senha precisa de pelo menos ${SENHA_MIN} caracteres.`);
    if (!FUNCOES.includes(funcao)) throw new ErroHttp(400, "Escolha a função.");
    if (funcao === "ADMIN" && !podeGanharAdmin(await contarAdmins(eu.empresaId))) {
      throw new ErroHttp(409, "A empresa já tem 2 administradores.");
    }
    if (await prisma.usuario.findUnique({ where: { usuario } })) throw new ErroHttp(409, "Esse usuário já existe. Escolha outro.");

    return prisma.usuario.create({
      data: {
        nome,
        usuario,
        funcao,
        senhaHash: await bcrypt.hash(senha, 12),
        vinculos: { create: { empresaId: eu.empresaId, status: "APROVADO", decididoPorId: eu.id, decididoPor: eu.nome, decididoEm: new Date() } },
      },
      select: CAMPOS,
    });
  });
}
