import { prisma } from "@/lib/prisma";
import { ErroHttp } from "@/lib/sessao";
import { cpfN } from "@/lib/cpf";
import { placaN } from "@/lib/placa";
import { bloqueado, extrairIp, registrarTentativa, MENSAGEM_BLOQUEIO } from "@/lib/rate-limit";
import { serializarEmpresa } from "@/lib/registro-servidor";
import type { ConsultaMotorista } from "@/lib/registro-tipos";

const NAO_ACHOU = "Nenhuma entrada com esse CPF e essa placa. Confira com a portaria.";

/**
 * Busca as entradas do motorista por CPF + placa (cavalo, carreta ou bitrem).
 * Publica (sem login), por isso: limite de tentativas por IP e por CPF, e
 * devolve so o necessario para o comprovante.
 */
export async function consultarMotorista(req: Request, b: { cpf?: unknown; placa?: unknown; empresa?: unknown }): Promise<ConsultaMotorista> {
  const cpf = cpfN(b.cpf);
  const placa = placaN(b.placa);
  if (cpf.length !== 11) throw new ErroHttp(400, "Digite o CPF completo.");
  if (placa.length !== 7) throw new ErroHttp(400, "Digite a placa completa.");

  const ip = extrairIp(req.headers);
  if (await bloqueado("MOTORISTA", cpf, ip)) throw new ErroHttp(429, MENSAGEM_BLOQUEIO);

  // Hoje so existe a Magnalog; o slug vem do QR quando houver mais empresas
  const slug = String(b.empresa || "magnalog");
  const empresa = await prisma.empresa.findUnique({ where: { slug } });
  if (!empresa) throw new ErroHttp(404, "Empresa não encontrada.");

  const regs = await prisma.registro.findMany({
    where: { empresaId: empresa.id, cpf, OR: [{ placa }, { carreta: placa }, { bitrem: placa }] },
    orderBy: { entrada: "desc" },
    take: 10,
    select: {
      id: true, placa: true, carreta: true, bitrem: true, motorista: true, operacao: true, transportadora: true, fornecedor: true,
      setor: true, doca: true, nf: true, status: true, entrada: true, saida: true,
      libPor: true, libEm: true, libObs: true, ciencia: true, exemplo: true,
      carretaFicou: true, bitremFicou: true, retiradaEm: true, retiradaCavalo: true,
    },
  });
  await registrarTentativa("MOTORISTA", cpf, ip, regs.length > 0);
  if (!regs.length) throw new ErroHttp(404, NAO_ACHOU);

  const iso = (d: Date | null) => (d ? d.toISOString() : null);
  return {
    empresa: serializarEmpresa(empresa),
    registros: regs.map((r) => ({
      ...r,
      entrada: r.entrada.toISOString(),
      saida: iso(r.saida),
      libEm: iso(r.libEm),
      ciencia: iso(r.ciencia),
      retiradaEm: iso(r.retiradaEm),
    })),
  };
}
