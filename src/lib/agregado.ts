// Cadastro de agregado: cavalo e motorista que a Magnalog ja conhece e
// autoriza a entrar. Na Entrada, a placa dele preenche o motorista sozinha.
import { cpfN, cpfValido } from "@/lib/cpf";
import { placaN, placaValida } from "@/lib/placa";

export type AgregadoDTO = {
  id: string;
  placa: string;
  motorista: string;
  cpf: string;
  telefone: string | null;
  ativo: boolean;
};

/** select do Prisma que devolve exatamente o AgregadoDTO. */
export const CAMPOS_AGREGADO = { id: true, placa: true, motorista: true, cpf: true, telefone: true, ativo: true } as const;

export type AgregadoInput =Pick<AgregadoDTO, "placa" | "motorista" | "cpf" | "telefone">;

/** Confere e normaliza o corpo do cadastro. Funcao pura (testada). */
export function lerAgregado(b: unknown): { ok: true; dados: AgregadoInput } | { ok: false; erro: string } {
  const o = (b && typeof b === "object" ? b : {}) as Record<string, unknown>;
  const placa = placaN(String(o.placa ?? ""));
  const motorista = String(o.motorista ?? "").trim();
  const cpf = cpfN(String(o.cpf ?? ""));
  const telefone = String(o.telefone ?? "").trim() || null;
  if (!placaValida(placa)) return { ok: false, erro: "Informe a placa completa do cavalo (7 caracteres)." };
  if (motorista.length < 3) return { ok: false, erro: "Informe o nome do motorista." };
  if (!cpfValido(cpf)) return { ok: false, erro: "CPF inválido — confira os números." };
  return { ok: true, dados: { placa, motorista, cpf, telefone } };
}
