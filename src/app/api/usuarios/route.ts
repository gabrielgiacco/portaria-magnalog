import bcrypt from "bcryptjs";
import type { Funcao } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ErroHttp, exigirSessao, responder } from "@/lib/sessao";
import { CAMPOS_USUARIO as CAMPOS, FUNCOES, SENHA_MIN, USUARIO_RE } from "@/lib/usuarios";

export function GET() {
  return responder(async () => {
    const eu = await exigirSessao(["ADMIN"]);
    return prisma.usuario.findMany({ where: { empresaId: eu.empresaId }, select: CAMPOS, orderBy: { criadoEm: "asc" } });
  });
}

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
    if (await prisma.usuario.findUnique({ where: { usuario } })) throw new ErroHttp(409, "Esse usuário já existe. Escolha outro.");

    return prisma.usuario.create({
      data: { empresaId: eu.empresaId, nome, usuario, funcao, senhaHash: await bcrypt.hash(senha, 12) },
      select: CAMPOS,
    });
  });
}
