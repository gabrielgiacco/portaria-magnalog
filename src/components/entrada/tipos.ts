import { CAMPOS_TEXTO } from "@/lib/registro-tipos";
import type { CampoTexto, Operacao } from "@/lib/registro-tipos";

/** Estado do formulario: texto em tudo, exceto operacao, lacres e entrada. */
export type Form = Record<CampoTexto, string> & {
  operacao: Operacao | "";
  lacres: "com" | "sem" | "";
  entrada: string; // datetime-local, so na edicao; no cadastro novo vale a hora de salvar
};

export function formVazio(): Form {
  const campos = Object.fromEntries(CAMPOS_TEXTO.map((k) => [k, ""])) as Record<CampoTexto, string>;
  return { ...campos, operacao: "", lacres: "", entrada: "" };
}
