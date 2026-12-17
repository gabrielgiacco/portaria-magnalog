// Regras do formulario de entrada, sem React. Valores ja vem normalizados
// pelos campos (placaN, cpfMask); aqui so se confere e se converte.
import { CAMPOS_TEXTO } from "@/lib/registro-tipos";
import type { CampoTexto, EntradaInput, RegistroDTO } from "@/lib/registro-tipos";
import { cpfF, cpfValido } from "@/lib/cpf";
import { placaValida } from "@/lib/placa";
import { paraInput } from "@/lib/formato";
import type { DadosPlaca, MotoristaConhecido } from "@/lib/placa-conhecida";
import type { Form } from "./tipos";
import { formVazio } from "./tipos";

/** Primeiro erro encontrado, na ordem em que a guarita le o formulario. */
export function validarForm(f: Form): string | null {
  if (!placaValida(f.placa)) return "Informe a placa completa (7 caracteres).";
  if (f.motorista.trim().length < 3) return "Informe o nome do motorista.";
  if (!cpfValido(f.cpf)) return "CPF inválido — confira os números. É com ele que o motorista vê o comprovante.";
  if (!f.operacao) return "Escolha descarga ou coleta.";
  return null;
}

/** Corpo do POST e do PATCH. No cadastro novo o servidor grava a hora de agora. */
export function paraCorpo(f: Form): EntradaInput {
  const c: Partial<Record<CampoTexto, string>> = {};
  for (const k of CAMPOS_TEXTO) c[k] = f[k];
  return {
    ...c,
    operacao: f.operacao as EntradaInput["operacao"],
    lacres: f.lacres,
    entrada: f.entrada ? new Date(f.entrada).toISOString() : "",
  };
}

/** Registro salvo -> estado do formulario (modo edicao). */
export function paraForm(r: RegistroDTO): Form {
  const f: Form = { ...formVazio(), operacao: r.operacao, lacres: r.lacres ?? "", entrada: paraInput(r.entrada) };
  for (const k of CAMPOS_TEXTO) f[k] = r[k] ?? "";
  f.cpf = cpfF(r.cpf);
  return f;
}

const CAMPOS_MOTORISTA = ["motorista", "cpf", "rg", "cnh", "telefone"] as const;

/** Valores que o sistema preencheu sozinho, para desfazer se a placa mudar. */
export type Auto = Partial<Record<CampoTexto, string>>;

/** Placa trocada: limpa o que foi preenchido sozinho e o porteiro nao mexeu. */
export function desfazerAuto(f: Form, auto: Auto): Form {
  const n = { ...f };
  for (const [k, v] of Object.entries(auto) as [CampoTexto, string][]) if (n[k] === v) n[k] = "";
  return n;
}

function dadosMotorista(m: MotoristaConhecido | null): [CampoTexto, string][] {
  if (!m) return CAMPOS_MOTORISTA.map((k) => [k, ""]);
  return [["motorista", m.motorista], ["cpf", cpfF(m.cpf)], ["rg", m.rg ?? ""], ["cnh", m.cnh ?? ""], ["telefone", m.telefone ?? ""]];
}

/**
 * Placa conhecida: preenche o veiculo da ultima vez e, se so um motorista ja
 * entrou com ela, o motorista tambem. Com varios, o porteiro escolhe.
 * Nunca apaga o que a pessoa digitou.
 */
export function preencherPlaca(f: Form, d: DadosPlaca): { form: Form; auto: Auto; escolhido: string | null } {
  const v = d.veiculo;
  const pares: [CampoTexto, string][] = v
    ? [["carreta", v.carreta ?? ""], ["bitrem", v.bitrem ?? ""], ["transportadora", v.transportadora ?? ""]]
    : [];
  const unico = d.motoristas.length === 1 ? d.motoristas[0] : null;
  if (unico) pares.push(...dadosMotorista(unico));
  const form = { ...f };
  const auto: Auto = {};
  for (const [k, val] of pares) {
    if (val && !f[k].trim()) {
      form[k] = val;
      auto[k] = val;
    }
  }
  return { form, auto, escolhido: unico ? unico.cpf : null };
}

/** Motorista tocado na lista (ou null = "Outro motorista", campos limpos). */
export function escolherMotorista(f: Form, m: MotoristaConhecido | null, auto: Auto): { form: Form; auto: Auto } {
  const form = { ...f };
  const novo: Auto = { ...auto };
  for (const [k, val] of dadosMotorista(m)) {
    form[k] = val;
    if (val) novo[k] = val;
    else delete novo[k];
  }
  return { form, auto: novo };
}
