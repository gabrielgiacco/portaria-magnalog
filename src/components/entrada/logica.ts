// Regras do formulario de entrada, sem React. Valores ja vem normalizados
// pelos campos (placaN, cpfMask); aqui so se confere e se converte.
import { CAMPOS_TEXTO } from "@/lib/registro-tipos";
import type { CampoTexto, EntradaInput, RegistroDTO } from "@/lib/registro-tipos";
import { cpfF, cpfValido } from "@/lib/cpf";
import { placaValida } from "@/lib/placa";
import { paraInput } from "@/lib/formato";
import type { AgregadoDTO } from "@/lib/agregado";
import type { Form, UltimoRegistro } from "./tipos";
import { formVazio } from "./tipos";

/** Primeiro erro encontrado, na ordem em que a guarita le o formulario. */
export function validarForm(f: Form): string | null {
  if (!placaValida(f.placa)) return "Informe a placa completa (7 caracteres).";
  if (f.motorista.trim().length < 3) return "Informe o nome do motorista.";
  if (!cpfValido(f.cpf)) return "CPF inválido — confira os números. É com ele que o motorista vê o comprovante.";
  if (!f.operacao) return "Escolha descarga ou coleta.";
  return null;
}

/** Corpo do POST e do PATCH. A data vazia significa "agora" no servidor. */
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

/** Placa de agregado autorizado: preenche o motorista dele (so campos vazios). */
export function preencherAgregado(f: Form, a: AgregadoDTO): Form {
  return completar(f, [
    ["motorista", a.motorista],
    ["cpf", cpfF(a.cpf)],
    ["telefone", a.telefone],
    ["transportadora", "Agregado"],
  ]);
}

function completar(f: Form, pares: [CampoTexto, string | null][]): Form {
  const n = { ...f };
  for (const [k, v] of pares) if (v && !f[k].trim()) n[k] = v;
  return n;
}

/** Preenche so o que ainda esta vazio. Nunca apaga o que a pessoa digitou. */
export function preencherVazios(f: Form, u: UltimoRegistro): Form {
  const pares: [CampoTexto, string | null][] = [
    ["carreta", u.carreta],
    ["bitrem", u.bitrem],
    ["motorista", u.motorista],
    ["cpf", u.cpf ? cpfF(u.cpf) : null],
    ["rg", u.rg],
    ["cnh", u.cnh],
    ["telefone", u.telefone],
    ["transportadora", u.transportadora],
  ];
  return completar(f, pares);
}
