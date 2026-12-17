import type { TipoFoto } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ErroHttp, exigirSessao, responder } from "@/lib/sessao";
import { registroDaEmpresa } from "@/lib/registro-servidor";
import { apagarObjeto, infoObjeto, linkLeitura, prefixoFotos } from "@/lib/r2";
import { FOTO_MAX_BYTES, TIPOS_FOTO, type FotoDTO } from "@/lib/foto-tipos";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

const tipoValido = (t: unknown): t is TipoFoto => TIPOS_FOTO.some((x) => x.valor === t);

async function paraDTO(f: { id: string; tipo: TipoFoto; criadoEm: Date; r2Key: string; naSaida: boolean }): Promise<FotoDTO> {
  return { id: f.id, tipo: f.tipo, criadoEm: f.criadoEm.toISOString(), url: await linkLeitura(f.r2Key), naSaida: f.naSaida };
}

/** GET -> fotos do registro, cada uma com link temporario (10 min). So a equipe. */
export function GET(_req: Request, { params }: Ctx) {
  return responder(async () => {
    const eu = await exigirSessao();
    const r = await registroDaEmpresa(params.id, eu);
    const fotos = await prisma.foto.findMany({ where: { registroId: r.id }, orderBy: { criadoEm: "asc" } });
    return Promise.all(fotos.map(paraDTO));
  });
}

/**
 * POST { chave, tipo, clientId, naSaida? } -> confirma a foto que o aparelho ja enviou ao
 * R2 pelo link de /assinar. Confere que o arquivo existe, e JPEG e cabe no
 * limite. Mesmo clientId de novo devolve a mesma foto (reenvio nao duplica).
 */
export function POST(req: Request, { params }: Ctx) {
  return responder(async () => {
    const eu = await exigirSessao();
    const r = await registroDaEmpresa(params.id, eu);
    const b = await req.json().catch(() => ({}));
    const chave = String(b?.chave ?? "");
    const clientId = String(b?.clientId ?? "").slice(0, 64) || null;
    if (!tipoValido(b?.tipo)) throw new ErroHttp(400, "Tipo de foto inválido.");
    if (!chave.startsWith(prefixoFotos(r.id)) || chave.includes("..")) throw new ErroHttp(400, "Foto não pertence a este registro.");

    if (clientId) {
      const ja = await prisma.foto.findUnique({ where: { clientId } });
      if (ja) {
        if (ja.registroId !== r.id) throw new ErroHttp(409, "Foto repetida.");
        return paraDTO(ja);
      }
    }

    const info = await infoObjeto(chave);
    if (!info) throw new ErroHttp(400, "A foto não chegou. Tente enviar de novo.");
    if (info.tipo !== "image/jpeg" || info.tamanho > FOTO_MAX_BYTES) {
      await apagarObjeto(chave).catch(() => {});
      throw new ErroHttp(400, "Arquivo recusado: precisa ser foto JPEG de até 3 MB.");
    }

    const f = await prisma.foto.create({ data: { registroId: r.id, tipo: b.tipo, r2Key: chave, clientId, naSaida: b?.naSaida === true } });
    return paraDTO(f);
  });
}
