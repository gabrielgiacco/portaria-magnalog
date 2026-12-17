import type { Usuario } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { inicioAtividade, porteiroParado } from "@/lib/acesso";

// Prazos (7 dias da remocao de admin, 30 dias do porteiro parado) aplicados na
// hora em que alguem le o acesso: sem Cron. Quem le primeiro aplica.

export type EstadoAcesso = "OK" | "AGUARDANDO" | "PARADA" | "SEM_ACESSO" | "DESATIVADO";
export type Acesso = { estado: EstadoAcesso; empresas: string[]; usuario: Usuario | null };

const POR_INATIVIDADE = "Sistema (30 dias sem registro)";
const POR_PRAZO = "Sistema (remoção em 7 dias)";

/** Conclui remocoes de admin vencidas. Devolve quantas concluiu. */
export async function concluirRemocoesVencidas(filtro: { empresaId: string } | { alvoId: string }): Promise<number> {
  const agora = new Date();
  const vencidas = await prisma.remocaoAdmin.findMany({ where: { ...filtro, status: "PENDENTE", venceEm: { lte: agora } } });
  let feitas = 0;
  for (const r of vencidas) {
    // Nunca deixa a empresa sem admin: sem outro admin aprovado, o pedido cai
    const outros = await prisma.vinculo.count({
      where: { empresaId: r.empresaId, status: "APROVADO", usuarioId: { not: r.alvoId }, usuario: { funcao: "ADMIN", ativo: true } },
    });
    if (!outros) {
      await prisma.remocaoAdmin.update({ where: { id: r.id }, data: { status: "CANCELADA", decididoEm: agora } });
      continue;
    }
    await prisma.$transaction([
      prisma.remocaoAdmin.update({ where: { id: r.id }, data: { status: "CONCLUIDA", decididoEm: agora } }),
      prisma.vinculo.updateMany({
        where: { usuarioId: r.alvoId, empresaId: r.empresaId, status: "APROVADO" },
        data: { status: "REMOVIDO", decididoPorId: null, decididoPor: POR_PRAZO, decididoEm: agora },
      }),
      prisma.usuario.update({ where: { id: r.alvoId }, data: { funcao: "ESCRITORIO" } }),
    ]);
    feitas++;
  }
  return feitas;
}

type VinculoAprovado = { decididoEm: Date | null };

/** Suspende (em todas as empresas) o porteiro que passou 30 dias sem registrar. */
async function suspenderSeParado(u: Pick<Usuario, "id" | "funcao" | "ultimoRegistroEm">, aprovados: VinculoAprovado[], agora: Date) {
  if (u.funcao !== "PORTARIA" || !aprovados.length) return false;
  if (!porteiroParado(inicioAtividade(u.ultimoRegistroEm, aprovados.map((v) => v.decididoEm)), agora)) return false;
  await prisma.vinculo.updateMany({
    where: { usuarioId: u.id, status: "APROVADO" },
    data: { status: "SUSPENSO", decididoPorId: null, decididoPor: POR_INATIVIDADE, decididoEm: agora },
  });
  return true;
}

/** Aplica a inatividade aos porteiros de uma empresa (aba Usuarios do admin). */
export async function suspenderParados(empresaId: string) {
  const agora = new Date();
  const porteiros = await prisma.usuario.findMany({
    where: { funcao: "PORTARIA", vinculos: { some: { empresaId, status: "APROVADO" } } },
    select: { id: true, funcao: true, ultimoRegistroEm: true, vinculos: { where: { status: "APROVADO" }, select: { decididoEm: true } } },
  });
  for (const p of porteiros) await suspenderSeParado(p, p.vinculos, agora);
}

/**
 * Situacao do usuario e empresas que ele acessa agora. Lido a cada requisicao
 * (callback jwt) e no login: tirar o acesso vale na hora.
 */
export async function carregarAcesso(usuarioId: string, refeito = false): Promise<Acesso> {
  const u = await prisma.usuario.findUnique({
    where: { id: usuarioId },
    include: { vinculos: { select: { empresaId: true, status: true, decididoEm: true, empresa: { select: { status: true } } } } },
  });
  if (!u) return { estado: "DESATIVADO", empresas: [], usuario: null };
  const { vinculos, ...usuario } = u;
  if (!u.ativo) return { estado: "DESATIVADO", empresas: [], usuario };

  if (u.funcao === "ADMIN" && !refeito && (await concluirRemocoesVencidas({ alvoId: u.id }))) {
    return carregarAcesso(usuarioId, true);
  }

  const aprovados = vinculos.filter((v) => v.status === "APROVADO" && v.empresa.status === "ATIVA");
  if (await suspenderSeParado(u, aprovados, new Date())) return { estado: "PARADA", empresas: [], usuario };
  if (aprovados.length) return { estado: "OK", empresas: aprovados.map((v) => v.empresaId), usuario };
  if (vinculos.some((v) => v.status === "SUSPENSO")) return { estado: "PARADA", empresas: [], usuario };
  if (vinculos.some((v) => v.status === "PENDENTE")) return { estado: "AGUARDANDO", empresas: [], usuario };
  return { estado: "SEM_ACESSO", empresas: [], usuario };
}

/** Marca a atividade do porteiro (entrada, saida ou retirada registrada). */
export function marcarAtividade(usuarioId: string) {
  return prisma.usuario.update({ where: { id: usuarioId }, data: { ultimoRegistroEm: new Date() } });
}
