import { CAMPOS_TEXTO } from "@/lib/registro-tipos";
import type { CampoTexto, Operacao } from "@/lib/registro-tipos";

/** Estado do formulario: texto em tudo, exceto operacao, lacres e entrada. */
export type Form = Record<CampoTexto, string> & {
  operacao: Operacao | "";
  lacres: "com" | "sem" | "";
  entrada: string; // valor do datetime-local; vazio = agora
};

/** Ultimo registro da mesma placa, para o botao "Preencher". */
export type UltimoRegistro = {
  entrada: string;
  motorista: string;
  cpf: string;
  rg: string | null;
  cnh: string | null;
  telefone: string | null;
  carreta: string | null;
  bitrem: string | null;
  transportadora: string | null;
};

export function formVazio(): Form {
  const campos = Object.fromEntries(CAMPOS_TEXTO.map((k) => [k, ""])) as Record<CampoTexto, string>;
  return { ...campos, operacao: "", lacres: "", entrada: "" };
}
