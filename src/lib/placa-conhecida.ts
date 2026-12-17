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

/** Placa encontrada pelo comeco digitado (lista de sugestoes da Entrada). */
export type PlacaSugerida = { placa: string; motorista: string | null; agregado: boolean };

type RegMotorista = Pick<MotoristaConhecido, "motorista" | "cpf" | "rg" | "cnh" | "telefone"> & { entrada: Date };

/**
 * Um motorista por CPF. Agregados autorizados primeiro; depois os registros,
 * do mais recente ao mais antigo. O agregado ganha RG/CNH da ultima entrada dele.
 */
export function juntarMotoristas(agregados: AgregadoDTO[], regs: RegMotorista[], max = MAX_MOTORISTAS): MotoristaConhecido[] {
  const porCpf = new Map<string, MotoristaConhecido>();
  for (const ag of agregados) {
    if (!ag.ativo || porCpf.has(ag.cpf) || porCpf.size >= max) continue;
    porCpf.set(ag.cpf, {
      motorista: ag.motorista, cpf: ag.cpf, rg: null, cnh: null, telefone: ag.telefone, agregado: true, ultima: null,
    });
  }
  for (const r of regs) {
    const m = porCpf.get(r.cpf);
    if (m) {
      if (m.agregado && !m.ultima) {
        m.ultima = r.entrada.toISOString();
        m.rg = r.rg;
        m.cnh = r.cnh;
        m.telefone = m.telefone ?? r.telefone;
      }
      continue;
    }
    if (porCpf.size >= max) continue;
    porCpf.set(r.cpf, {
      motorista: r.motorista, cpf: r.cpf, rg: r.rg, cnh: r.cnh, telefone: r.telefone,
      agregado: false, ultima: r.entrada.toISOString(),
    });
  }
  return [...porCpf.values()];
}

/**
 * O que se sabe da placa: motoristas (agregado bloqueado fica fora da lista,
 * o aviso vermelho ja cuida dele) e o veiculo da ultima entrada.
 */
export function montarDadosPlaca(regs: RegistroDaPlaca[], agregado: AgregadoDTO | null): DadosPlaca {
  const ag = agregado?.ativo ? agregado : null;
  const r0 = regs[0];
  const transportadora = ag ? "Agregado" : r0?.transportadora ?? null;
  const veiculo = r0 || ag ? { carreta: r0?.carreta ?? null, bitrem: r0?.bitrem ?? null, transportadora } : null;
  return { veiculo, motoristas: juntarMotoristas(ag ? [ag] : [], regs), agregado };
}

/** Placas distintas (agregados primeiro), cada uma com o motorista mais recente. */
export function juntarPlacas(
  agregados: Pick<AgregadoDTO, "placa" | "motorista" | "ativo">[],
  regs: { placa: string; motorista: string }[],
  max = MAX_MOTORISTAS,
): PlacaSugerida[] {
  const m = new Map<string, PlacaSugerida>();
  for (const a of agregados) if (a.ativo && !m.has(a.placa)) m.set(a.placa, { placa: a.placa, motorista: a.motorista, agregado: true });
  for (const r of regs) if (!m.has(r.placa)) m.set(r.placa, { placa: r.placa, motorista: r.motorista, agregado: false });
  return [...m.values()].slice(0, max);
}

/** Nome para comparar: minusculo e sem acento ("Sérgio" -> "sergio"). */
export function semAcento(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/** Quem comeca com o termo vem antes de quem so contem; o resto mantem a ordem. */
export function comecaPrimeiro<T>(itens: T[], nome: (i: T) => string, termo: string): T[] {
  const t = semAcento(termo);
  const c = (i: T) => (semAcento(nome(i)).startsWith(t) ? 0 : 1);
  return itens.map((i, n) => [i, n] as const).sort((a, b) => c(a[0]) - c(b[0]) || a[1] - b[1]).map(([i]) => i);
}
