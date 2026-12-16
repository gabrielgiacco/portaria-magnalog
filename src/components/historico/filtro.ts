// Periodo, busca e situacao do Historico. Funcoes puras: sem React.
import { placaN } from "@/lib/placa";
import { cpfN } from "@/lib/cpf";
import { dentro, type RegistroDTO } from "@/lib/registro-tipos";

export type Periodo = "hoje" | "7" | "30" | "182" | "365";
export type Situacao = "todos" | "patio" | "saiu";

export const PERIODOS: { valor: Periodo; rotulo: string }[] = [
  { valor: "hoje", rotulo: "Hoje" },
  { valor: "7", rotulo: "7 dias" },
  { valor: "30", rotulo: "30 dias" },
  { valor: "182", rotulo: "6 meses" },
  { valor: "365", rotulo: "12 meses" },
];

export const SITUACOES: { valor: Situacao; rotulo: string }[] = [
  { valor: "todos", rotulo: "Todos" },
  { valor: "patio", rotulo: "No pátio" },
  { valor: "saiu", rotulo: "Saíram" },
];

/** Inicio do periodo: "Hoje" e a meia-noite local; os demais, N dias atras. */
export function desdeDe(periodo: Periodo): Date {
  if (periodo === "hoje") {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }
  return new Date(Date.now() - Number(periodo) * 864e5);
}

/**
 * Casa a busca: texto em motorista, transportadora, fornecedor, NF, doca,
 * setor ou agendamento; placa (parcial) em placa, carreta ou bitrem; e 3 ou
 * mais digitos dentro do CPF.
 */
export function casaBusca(r: RegistroDTO, termo: string): boolean {
  const t = termo.trim().toLowerCase();
  if (!t) return true;
  const textos = [r.motorista, r.transportadora, r.fornecedor, r.nf, r.doca, r.setor, r.agendamento, r.retiradaMotorista];
  if (textos.some((c) => (c ?? "").toLowerCase().includes(t))) return true;
  const p = placaN(termo);
  if (p && [r.placa, r.carreta, r.bitrem, r.retiradaCavalo].some((c) => placaN(c).includes(p))) return true;
  const digitos = termo.replace(/\D/g, "");
  return digitos.length >= 3 && cpfN(r.cpf).includes(digitos);
}

export function casaSituacao(r: RegistroDTO, situacao: Situacao): boolean {
  if (situacao === "todos") return true;
  return situacao === "patio" ? dentro(r) : !dentro(r);
}
