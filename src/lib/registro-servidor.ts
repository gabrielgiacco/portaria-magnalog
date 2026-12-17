import type { Empresa, Registro } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ErroHttp, type UsuarioSessao } from "@/lib/sessao";
import { placaN, placaValida } from "@/lib/placa";
import { cpfN, cpfValido } from "@/lib/cpf";
import { CAMPOS_TEXTO, type EmpresaDTO, type EntradaInput, type RegistroDTO } from "@/lib/registro-tipos";

const iso = (d: Date | null) => (d ? d.toISOString() : null);

export function serializar(r: Registro): RegistroDTO {
  return {
    ...r,
    lacres: r.lacres === "com" || r.lacres === "sem" ? r.lacres : null,
    entrada: r.entrada.toISOString(),
    saida: iso(r.saida),
    libEm: iso(r.libEm),
    ciencia: iso(r.ciencia),
    editadoEm: iso(r.editadoEm),
    libRetEm: iso(r.libRetEm),
    retiradaEm: iso(r.retiradaEm),
  } as RegistroDTO;
}

export function serializarEmpresa(e: Empresa): EmpresaDTO {
  return { id: e.id, nome: e.nome, slug: e.slug, exigeLiberacao: e.exigeLiberacao, setores: e.setores, regras: e.regras };
}

/**
 * Registro de uma empresa do usuario, ou 404. Nunca busca so pelo id. O
 * porteiro so enxerga quem ainda esta no patio (nao ve historico).
 */
export async function registroDaEmpresa(id: string, eu: UsuarioSessao) {
  const r = await prisma.registro.findFirst({
    where: { id, empresaId: { in: eu.empresas }, ...(eu.funcao === "PORTARIA" ? { status: { not: "SAIU" } } : {}) },
  });
  if (!r) throw new ErroHttp(404, "Registro não encontrado.");
  return r;
}

const LIMITE = 200;
const LIMITE_OBS = 2000;
// Tolerancia de relogio entre o aparelho da guarita e o servidor
const FOLGA_FUTURO_MS = 5 * 60_000;

/** Data opcional vinda do aparelho: vazio = agora; recusa data no futuro. */
export function dataInformada(v: unknown, rotulo: string): Date {
  if (v === undefined || v === null || v === "") return new Date();
  const d = new Date(String(v));
  if (isNaN(d.getTime())) throw new ErroHttp(400, `${rotulo} inválido.`);
  if (d.getTime() > Date.now() + FOLGA_FUTURO_MS) throw new ErroHttp(400, `${rotulo} não pode ficar no futuro.`);
  return d;
}

/**
 * Valida o formulario de entrada e devolve os campos prontos para o Prisma.
 * Mesmas regras do artefato: placa completa, motorista, CPF (agora com digito
 * verificador) e operacao.
 */
export function validarEntrada(b: EntradaInput) {
  const t: Record<string, string | null> = {};
  for (const k of CAMPOS_TEXTO) {
    const v = String(b[k] ?? "").trim();
    const max = k === "obs" ? LIMITE_OBS : LIMITE;
    if (v.length > max) throw new ErroHttp(400, `O campo ${k} passou de ${max} caracteres.`);
    t[k] = v || null;
  }
  const placa = placaN(t.placa);
  const carreta = t.carreta ? placaN(t.carreta) : null;
  const bitrem = t.bitrem ? placaN(t.bitrem) : null;
  const cpf = cpfN(t.cpf);

  if (!placaValida(placa)) throw new ErroHttp(400, "Informe a placa completa (ex.: ABC1D23).");
  if (carreta && !placaValida(carreta)) throw new ErroHttp(400, "Placa da carreta incompleta.");
  if (bitrem && !placaValida(bitrem)) throw new ErroHttp(400, "Placa da 2ª carreta incompleta.");
  if ((t.motorista || "").length < 3) throw new ErroHttp(400, "Informe o nome do motorista.");
  if (!cpfValido(cpf)) throw new ErroHttp(400, "CPF do motorista inválido — confira os números. É com ele que o motorista vê o comprovante.");
  if (b.operacao !== "DESCARGA" && b.operacao !== "COLETA") throw new ErroHttp(400, "Escolha descarga ou coleta.");
  const lacres = b.lacres === "com" || b.lacres === "sem" ? b.lacres : null;

  return {
    ...t,
    placa,
    carreta,
    bitrem,
    cpf,
    motorista: t.motorista as string,
    operacao: b.operacao,
    lacres,
    entrada: dataInformada(b.entrada, "Horário de entrada"),
  };
}
