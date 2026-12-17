import { prisma } from "@/lib/prisma";
import { ErroHttp, type UsuarioSessao } from "@/lib/sessao";
import { diasDesde } from "@/lib/acesso";
import { concluirRemocoesVencidas, suspenderParados } from "@/lib/acesso-servidor";
import type { MembroEquipe, RespostaEquipe } from "@/lib/usuarios";

/** Admins com acesso aprovado e conta ativa na empresa. */
export function contarAdmins(empresaId: string) {
  return prisma.vinculo.count({ where: { empresaId, status: "APROVADO", usuario: { funcao: "ADMIN", ativo: true } } });
}

/** Usuario com acesso (aprovado ou parado) a empresa do admin, ou 404. */
export async function membroDaEmpresa(id: string, eu: UsuarioSessao) {
  const v = await prisma.vinculo.findFirst({
    where: { usuarioId: id, empresaId: eu.empresaId, status: { in: ["APROVADO", "SUSPENSO"] } },
    include: { usuario: true },
  });
  if (!v) throw new ErroHttp(404, "Usuário não encontrado.");
  return v;
}

/** Tudo da aba Usuarios: equipe, pedidos de acesso e quantos admins ha. Aplica os prazos antes. */
export async function equipeDaEmpresa(empresaId: string): Promise<RespostaEquipe> {
  await Promise.all([suspenderParados(empresaId), concluirRemocoesVencidas({ empresaId })]);
  const agora = new Date();
  const [vinculos, pendentes, remocoes, admins] = await Promise.all([
    prisma.vinculo.findMany({
      where: { empresaId, status: { in: ["APROVADO", "SUSPENSO"] } },
      include: { usuario: true },
      orderBy: { usuario: { nome: "asc" } },
    }),
    prisma.vinculo.findMany({ where: { empresaId, status: "PENDENTE" }, include: { usuario: true }, orderBy: { pedidoEm: "asc" } }),
    prisma.remocaoAdmin.findMany({ where: { empresaId, status: "PENDENTE" } }),
    contarAdmins(empresaId),
  ]);
  const equipe = vinculos.map<MembroEquipe>(({ usuario: u, status }) => {
    const r = remocoes.find((x) => x.alvoId === u.id);
    return {
      id: u.id,
      nome: u.nome,
      usuario: u.usuario,
      funcao: u.funcao,
      ativo: u.ativo,
      acesso: status === "SUSPENSO" ? "SUSPENSO" : "APROVADO",
      diasSemRegistro: diasDesde(u.ultimoRegistroEm, agora),
      remocao: r ? { id: r.id, venceEm: r.venceEm.toISOString(), pedidoPor: r.pedidoPor, pedidoPorId: r.pedidoPorId } : null,
    };
  });
  const pedidos = pendentes
    .filter((v) => v.usuario.ativo)
    .map((v) => ({ vinculoId: v.id, nome: v.usuario.nome, usuario: v.usuario.usuario, funcao: v.usuario.funcao, pedidoEm: v.pedidoEm.toISOString() }));
  return { equipe, pedidos, admins };
}
