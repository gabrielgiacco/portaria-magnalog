import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { ErroHttp, responder } from "@/lib/sessao";
import { bloqueado, extrairIp, registrarTentativa, MENSAGEM_BLOQUEIO } from "@/lib/rate-limit";

/**
 * POST { usuario, senha } -> porteiro parado ha 30 dias (ferias, afastamento)
 * pede a liberacao de novo. Sem sessao: confere a senha como o login, e cada
 * empresa suspensa volta para os Pedidos do admin dela.
 */
export function POST(req: Request) {
  return responder(async () => {
    const b = await req.json().catch(() => ({}));
    const usuario = String(b.usuario || "").trim().toLowerCase();
    const senha = String(b.senha || "");
    if (!usuario || !senha) throw new ErroHttp(400, "Preencha usuário e senha.");
    const ip = extrairIp(req.headers);
    if (await bloqueado("LOGIN", usuario, ip)) throw new ErroHttp(429, MENSAGEM_BLOQUEIO);

    const u = await prisma.usuario.findUnique({ where: { usuario } });
    const ok = !!u && (await bcrypt.compare(senha, u.senhaHash));
    await registrarTentativa("LOGIN", usuario, ip, ok);
    if (!u || !ok) throw new ErroHttp(401, "Usuário ou senha incorretos.");

    const n = await prisma.vinculo.updateMany({
      where: { usuarioId: u.id, status: "SUSPENSO" },
      data: { status: "PENDENTE", pedidoEm: new Date(), decididoPorId: null, decididoPor: null, decididoEm: null },
    });
    if (!n.count) throw new ErroHttp(409, "Não há acesso parado para pedir de novo.");
    return { ok: true };
  });
}
