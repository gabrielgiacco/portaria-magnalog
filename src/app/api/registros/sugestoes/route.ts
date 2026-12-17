import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { empresasDaConsulta, exigirSessao, responder } from "@/lib/sessao";
import { placaN } from "@/lib/placa";
import { CAMPOS_AGREGADO } from "@/lib/agregado";
import { comecaPrimeiro, juntarMotoristas, juntarPlacas, semAcento } from "@/lib/placa-conhecida";

// Registros lidos por busca: basta para achar ate 8 placas/motoristas distintos
const VARREDURA = 300;
// translate() do Postgres tira o acento do nome guardado, como semAcento() faz com o digitado
const COM = "áàâãäéèêëíìîïóòôõöúùûüç";
const SEM = "aaaaaeeeeiiiiooooouuuuc";

type RegNome = { entrada: Date; motorista: string; cpf: string; rg: string | null; cnh: string | null; telefone: string | null };

/**
 * Sugestoes enquanto o porteiro digita na Entrada:
 * GET ?placa=FG       -> placas ja vistas que comecam com FG (agregados primeiro)
 * GET ?motorista=Wel  -> motoristas cujo nome contem "Wel", com os dados para preencher
 * &empresa=<id>: so na empresa escolhida no formulario (senha, todas as do usuario).
 */
export function GET(req: Request) {
  return responder(async () => {
    const eu = await exigirSessao();
    const q = new URL(req.url).searchParams;
    const ids = empresasDaConsulta(eu, q.get("empresa"));
    const empresaId = { in: ids };

    if (q.has("placa")) {
      const ini = placaN(q.get("placa")).slice(0, 7);
      if (!ini) return [];
      const [agregados, regs] = await Promise.all([
        prisma.agregado.findMany({
          where: { empresaId, placa: { startsWith: ini } },
          orderBy: { placa: "asc" },
          select: { placa: true, motorista: true, ativo: true },
        }),
        prisma.registro.findMany({
          where: { empresaId, placa: { startsWith: ini } },
          orderBy: { entrada: "desc" },
          take: VARREDURA,
          select: { placa: true, motorista: true },
        }),
      ]);
      return juntarPlacas(agregados, regs);
    }

    const nome = semAcento(String(q.get("motorista") ?? "")).slice(0, 60);
    if (!nome) return [];
    const like = nome.replace(/[\\%_]/g, "\\$&");
    const [todosAgregados, regs] = await Promise.all([
      prisma.agregado.findMany({ where: { empresaId }, orderBy: { motorista: "asc" }, select: CAMPOS_AGREGADO }),
      // Quem comeca com o termo primeiro, depois quem so contem; os mais recentes antes
      prisma.$queryRaw<RegNome[]>`
        SELECT "entrada", "motorista", "cpf", "rg", "cnh", "telefone" FROM "Registro"
        WHERE "empresaId" IN (${Prisma.join(ids)})
          AND translate(lower("motorista"), ${COM}, ${SEM}) LIKE ${"%" + like + "%"}
        ORDER BY (translate(lower("motorista"), ${COM}, ${SEM}) LIKE ${like + "%"}) DESC, "entrada" DESC
        LIMIT ${VARREDURA}`,
    ]);
    const agregados = todosAgregados.filter((g) => semAcento(g.motorista).includes(nome));
    return comecaPrimeiro(juntarMotoristas(agregados, regs), (m) => m.motorista, nome);
  });
}
