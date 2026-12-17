import type { Mensagem } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ErroHttp, empresaAlvo, exigirSessao, responder } from "@/lib/sessao";
import { noExpediente } from "@/lib/expediente";
import { TEXTO_MAX, type MensagemDTO, type RespostaChat } from "@/lib/chat-tipos";

export const dynamic = "force-dynamic";

const LIMITE = 100;

const dto = (m: Mensagem): MensagemDTO => ({
  id: m.id,
  empresaId: m.empresaId,
  texto: m.texto,
  autorId: m.autorId,
  autorNome: m.autorNome,
  autorFuncao: m.autorFuncao,
  criadoEm: m.criadoEm.toISOString(),
});

/**
 * Chat geral de cada empresa. O porteiro de varias empresas recebe as
 * conversas de todas elas juntas (cada mensagem diz de qual empresa e).
 * GET /api/chat            -> ultimas 100 mensagens
 * GET /api/chat?desde=ISO  -> mensagens a partir desse instante (inclusive;
 *                             o aparelho descarta as que ja tem pelo id)
 */
export function GET(req: Request) {
  return responder(async () => {
    const u = await exigirSessao();
    const desdeTxt = new URL(req.url).searchParams.get("desde");
    const desde = desdeTxt ? new Date(desdeTxt) : null;
    if (desde && isNaN(+desde)) throw new ErroHttp(400, "Data inválida.");

    const lista = desde
      ? await prisma.mensagem.findMany({
          where: { empresaId: { in: u.empresas }, criadoEm: { gte: desde } },
          orderBy: { criadoEm: "asc" },
          take: LIMITE,
        })
      : (
          await prisma.mensagem.findMany({ where: { empresaId: { in: u.empresas } }, orderBy: { criadoEm: "desc" }, take: LIMITE })
        ).reverse();

    const r: RespostaChat = { mensagens: lista.map(dto), aberto: noExpediente() };
    return r;
  });
}

/** POST /api/chat { texto, empresaId? } -> so no horario comercial. */
export function POST(req: Request) {
  return responder(async () => {
    const u = await exigirSessao();
    if (!noExpediente()) throw new ErroHttp(403, "Chat fechado. Fora do horário, chame no WhatsApp.");
    const corpo = await req.json().catch(() => ({}));
    const texto = typeof corpo?.texto === "string" ? corpo.texto.trim() : "";
    if (!texto) throw new ErroHttp(400, "Escreva a mensagem.");
    if (texto.length > TEXTO_MAX) throw new ErroHttp(400, `Mensagem muito longa (máximo ${TEXTO_MAX} caracteres).`);

    const m = await prisma.mensagem.create({
      data: { empresaId: empresaAlvo(u, corpo?.empresaId), autorId: u.id, autorNome: u.nome, autorFuncao: u.funcao, texto },
    });
    return dto(m);
  });
}
