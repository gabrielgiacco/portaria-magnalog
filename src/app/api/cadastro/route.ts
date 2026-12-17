import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { ErroHttp, responder } from "@/lib/sessao";
import { slugDe, validarCadastro } from "@/lib/acesso";
import { bloqueado, extrairIp, registrarTentativa, MENSAGEM_BLOQUEIO } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/** GET /api/cadastro -> empresas que ja usam a portaria (publico: so nome). */
export function GET() {
  return responder(async () =>
    prisma.empresa.findMany({ where: { status: "ATIVA" }, orderBy: { nome: "asc" }, select: { id: true, nome: true } }),
  );
}

/**
 * POST /api/cadastro -> "Criar conta" (publico). A conta nasce sem acesso:
 * cada empresa pedida fica PENDENTE ate o admin dela aprovar. Empresa nova
 * fica PENDENTE ate o dono da plataforma aprovar, e quem pediu vira o admin.
 */
export function POST(req: Request) {
  return responder(async () => {
    const ip = extrairIp(req.headers);
    if (await bloqueado("CADASTRO", ip, ip)) throw new ErroHttp(429, MENSAGEM_BLOQUEIO);
    // Toda tentativa conta: freia criacao de contas em massa pelo mesmo IP
    await registrarTentativa("CADASTRO", ip, ip, false);

    const ativas = await prisma.empresa.findMany({ where: { status: "ATIVA" }, select: { id: true } });
    let c;
    try {
      c = validarCadastro(await req.json().catch(() => null), ativas.map((e) => e.id));
    } catch (e) {
      throw new ErroHttp(400, (e as Error).message);
    }
    if (await prisma.usuario.findUnique({ where: { usuario: c.usuario } })) {
      throw new ErroHttp(409, "Esse usuário já existe. Escolha outro.");
    }
    const senhaHash = await bcrypt.hash(c.senha, 12);
    const base = { nome: c.nome, usuario: c.usuario, senhaHash, funcao: c.funcao };

    if (!c.empresaNova) {
      await prisma.usuario.create({
        data: { ...base, vinculos: { create: c.empresas.map((empresaId) => ({ empresaId })) } },
      });
      return { ok: true, empresaNova: false };
    }

    const mesma = await prisma.empresa.findFirst({
      where: { nome: { equals: c.empresaNova, mode: "insensitive" }, status: { not: "RECUSADA" } },
      select: { status: true },
    });
    if (mesma) {
      throw new ErroHttp(409, mesma.status === "ATIVA" ? "Essa empresa já está na lista: escolha ela." : "Essa empresa já foi pedida e espera aprovação.");
    }
    const raiz = slugDe(c.empresaNova);
    let slug = raiz;
    for (let n = 2; await prisma.empresa.findUnique({ where: { slug }, select: { id: true } }); n++) slug = `${raiz}-${n}`;

    await prisma.empresa.create({
      data: {
        nome: c.empresaNova,
        slug,
        status: "PENDENTE",
        setores: [],
        regras: [],
        vinculos: { create: { usuario: { create: base } } },
      },
    });
    return { ok: true, empresaNova: true };
  });
}
