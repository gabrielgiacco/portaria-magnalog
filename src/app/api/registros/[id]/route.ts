import { prisma } from "@/lib/prisma";
import { ErroHttp, ESCRITORIO, exigirSessao, responder } from "@/lib/sessao";
import { registroDaEmpresa, serializar, validarEntrada } from "@/lib/registro-servidor";
import type { EntradaInput } from "@/lib/registro-tipos";
import { apagarObjeto } from "@/lib/r2";

type Ctx = { params: { id: string } };

/** Um registro (para o formulario de edicao). */
export function GET(_req: Request, { params }: Ctx) {
  return responder(async () => {
    const eu = await exigirSessao();
    return serializar(await registroDaEmpresa(params.id, eu.empresaId));
  });
}

/** Editar o cadastro da entrada. Fica marcado quem editou e quando. */
export function PATCH(req: Request, { params }: Ctx) {
  return responder(async () => {
    const eu = await exigirSessao();
    const atual = await registroDaEmpresa(params.id, eu.empresaId);
    const b = (await req.json().catch(() => ({}))) as EntradaInput;
    const d = validarEntrada({ ...b, entrada: b.entrada || atual.entrada.toISOString() });
    if (atual.saida && d.entrada > atual.saida) throw new ErroHttp(400, "A entrada não pode ficar depois da saída.");
    const r = await prisma.registro.update({
      where: { id: atual.id },
      data: { ...d, editadoPor: eu.nome, editadoEm: new Date() },
    });
    return serializar(r);
  });
}

/** Excluir: so escritorio/admin. Fotos saem junto (cascade). */
export function DELETE(_req: Request, { params }: Ctx) {
  return responder(async () => {
    const eu = await exigirSessao(ESCRITORIO);
    const atual = await registroDaEmpresa(params.id, eu.empresaId);
    const fotos = await prisma.foto.findMany({ where: { registroId: atual.id }, select: { r2Key: true } });
    await prisma.registro.delete({ where: { id: atual.id } }); // as linhas de Foto vao junto (cascade)
    // Arquivo que falhar ao apagar fica no bucket e some pela regra de 12 meses do R2
    await Promise.allSettled(fotos.map((f) => apagarObjeto(f.r2Key)));
    return { ok: true };
  });
}
