// O que a portaria ja sabe de uma placa: os motoristas que entraram com ela
// (todo registro fica guardado, agregado ou nao) e o veiculo da ultima vez.
// Sem Prisma: roda no servidor (montagem) e tipa a tela.
import type { AgregadoDTO } from "@/lib/agregado";

export type MotoristaConhecido = {
  motorista: string;
  cpf: string;
  rg: string | null;
  cnh: string | null;
  telefone: string | null;
  agregado: boolean;
  ultima: string | null; // ISO da ultima entrada com essa placa
};

export type VeiculoConhecido = { carreta: string | null; bitrem: string | null; transportadora: string | null };

export type DadosPlaca = {
  veiculo: VeiculoConhecido | null;
  motoristas: MotoristaConhecido[];
  agregado: AgregadoDTO | null;
};

export type RegistroDaPlaca = VeiculoConhecido &
  Pick<MotoristaConhecido, "motorista" | "cpf" | "rg" | "cnh" | "telefone"> & { entrada: Date };

export const MAX_MOTORISTAS = 8;

/**
 * Junta os registros da placa (do mais recente ao mais antigo) num motorista
 * por CPF. O agregado autorizado vem primeiro; agregado bloqueado nao entra
 * na lista (o aviso vermelho ja cuida dele).
 */
export function montarDadosPlaca(regs: RegistroDaPlaca[], agregado: AgregadoDTO | null): DadosPlaca {
  const porCpf = new Map<string, MotoristaConhecido>();
  const ag = agregado?.ativo ? agregado : null;
  if (ag) {
    porCpf.set(ag.cpf, {
      motorista: ag.motorista, cpf: ag.cpf, rg: null, cnh: null, telefone: ag.telefone, agregado: true, ultima: null,
    });
  }
  for (const r of regs) {
    const m = porCpf.get(r.cpf);
    if (m) {
      // Agregado: completa com o RG/CNH da entrada mais recente dele
      if (m.agregado && !m.ultima) {
        m.ultima = r.entrada.toISOString();
        m.rg = r.rg;
        m.cnh = r.cnh;
        m.telefone = m.telefone ?? r.telefone;
      }
      continue;
    }
    if (porCpf.size >= MAX_MOTORISTAS) continue;
    porCpf.set(r.cpf, {
      motorista: r.motorista, cpf: r.cpf, rg: r.rg, cnh: r.cnh, telefone: r.telefone,
      agregado: false, ultima: r.entrada.toISOString(),
    });
  }
  const r0 = regs[0];
  const transportadora = ag ? "Agregado" : r0?.transportadora ?? null;
  const veiculo = r0 || ag ? { carreta: r0?.carreta ?? null, bitrem: r0?.bitrem ?? null, transportadora } : null;
  return { veiculo, motoristas: [...porCpf.values()], agregado };
}
