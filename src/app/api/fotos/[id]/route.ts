import { prisma } from "@/lib/prisma";
import { ESCRITORIO, ErroHttp, exigirSessao, responder } from "@/lib/sessao";
import { apagarObjeto } from "@/lib/r2";

/** DELETE -> apaga a foto (banco e R2). So o escritorio. */
export function DELETE(_req: Request, { params }: { params: { id: string } }) {
  return responder(async () => {
    const eu = await exigirSessao(ESCRITORIO);
    const f = await prisma.foto.findFirst({ where: { id: params.id, registro: { empresaId: eu.empresaId } } });
    if (!f) throw new ErroHttp(404, "Foto não encontrada.");
    await prisma.foto.delete({ where: { id: f.id } });
    await apagarObjeto(f.r2Key).catch((e) => console.error("R2: foto ficou no bucket", f.r2Key, e));
    return { ok: true };
  });
}
