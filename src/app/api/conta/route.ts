import { prisma } from "@/lib/prisma";
import { ErroHttp, exigirSessao, responder } from "@/lib/sessao";
import type { SituacaoEmpresa } from "@/lib/acesso";

export const dynamic = "force-dynamic";


/** GET /api/conta -> empresas da portaria e a situacao do porteiro em cada uma. */
export function GET() {
  return responder(async () => {
    const eu = await exigirSessao(["PORTARIA"]);
    const [empresas, vinculos] = await Promise.all([
      prisma.empresa.findMany({ where: { status: "ATIVA" }, orderBy: { nome: "asc" }, select: { id: true, nome: true } }),
      prisma.vinculo.findMany({ where: { usuarioId: eu.id }, select: { empresaId: true, status: true } }),
    ]);
    return empresas.map<SituacaoEmpresa>((e) => ({ ...e, status: vinculos.find((v) => v.empresaId === e.id)?.status ?? null }));
  });
}

/** POST /api/conta { empresaId } -> porteiro pede para atender mais uma empresa. */
export function POST(req: Request) {
  return responder(async () => {
    const eu = await exigirSessao(["PORTARIA"]);
    const b = await req.json().catch(() => ({}));
    const empresaId = String(b.empresaId || "");
    const empresa = await prisma.empresa.findFirst({ where: { id: empresaId, status: "ATIVA" }, select: { id: true } });
    if (!empresa) throw new ErroHttp(404, "Empresa não encontrada.");
    const atual = await prisma.vinculo.findUnique({ where: { usuarioId_empresaId: { usuarioId: eu.id, empresaId } } });
    if (atual?.status === "APROVADO") throw new ErroHttp(409, "Você já atende essa empresa.");
    if (atual?.status === "PENDENTE") throw new ErroHttp(409, "O pedido já está com o administrador.");
    const pedido = { status: "PENDENTE" as const, pedidoEm: new Date(), decididoPorId: null, decididoPor: null, decididoEm: null };
    await prisma.vinculo.upsert({
      where: { usuarioId_empresaId: { usuarioId: eu.id, empresaId } },
      create: { usuarioId: eu.id, empresaId },
      update: pedido,
    });
    return { ok: true };
  });
}
