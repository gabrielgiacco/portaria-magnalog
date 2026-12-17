import { prisma } from "@/lib/prisma";
import { ErroHttp, exigirSessao, responder } from "@/lib/sessao";
import { registroDaEmpresa } from "@/lib/registro-servidor";
import { chaveFoto, linkEnvio } from "@/lib/r2";
import { FOTOS_MAX_POR_REGISTRO, TIPOS_FOTO } from "@/lib/foto-tipos";

/**
 * POST { tipo } -> { chave, url }: link de 5 min para o celular enviar a foto
 * direto ao R2 (PUT, Content-Type image/jpeg). Depois o aparelho confirma em
 * POST /api/registros/[id]/fotos.
 */
export function POST(req: Request, { params }: { params: { id: string } }) {
  return responder(async () => {
    const eu = await exigirSessao();
    const r = await registroDaEmpresa(params.id, eu.empresaId);
    const b = await req.json().catch(() => ({}));
    if (!TIPOS_FOTO.some((t) => t.valor === b?.tipo)) throw new ErroHttp(400, "Tipo de foto inválido.");
    const total = await prisma.foto.count({ where: { registroId: r.id } });
    if (total >= FOTOS_MAX_POR_REGISTRO) throw new ErroHttp(400, `Limite de ${FOTOS_MAX_POR_REGISTRO} fotos por registro.`);
    const chave = chaveFoto(r.id, b.tipo);
    return { chave, url: await linkEnvio(chave) };
  });
}
