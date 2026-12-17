import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ErroHttp, ESCRITORIO, exigirSessao, responder } from "@/lib/sessao";
import { serializarEmpresa } from "@/lib/registro-servidor";

export function GET() {
  return responder(async () => {
    const eu = await exigirSessao(ESCRITORIO);
    return serializarEmpresa(await prisma.empresa.findUniqueOrThrow({ where: { id: eu.empresaId } }));
  });
}

const lista = (v: unknown, rotulo: string, max: number) => {
  if (!Array.isArray(v)) throw new ErroHttp(400, `${rotulo}: formato inválido.`);
  const l = v.map((x) => String(x).trim()).filter(Boolean);
  if (l.length > max) throw new ErroHttp(400, `${rotulo}: no máximo ${max} itens.`);
  if (l.some((x) => x.length > 600)) throw new ErroHttp(400, `${rotulo}: item longo demais.`);
  return l;
};

/** Regras, setores e se a saida exige liberacao. So escritorio/admin. */
export function PATCH(req: Request) {
  return responder(async () => {
    const eu = await exigirSessao(ESCRITORIO);
    const b = await req.json().catch(() => ({}));
    const data: Prisma.EmpresaUpdateInput = {};
    if (b.regras !== undefined) data.regras = lista(b.regras, "Regras", 60);
    if (b.setores !== undefined) data.setores = lista(b.setores, "Setores", 40);
    if (b.exigeLiberacao !== undefined) data.exigeLiberacao = !!b.exigeLiberacao;
    return serializarEmpresa(await prisma.empresa.update({ where: { id: eu.empresaId }, data }));
  });
}
