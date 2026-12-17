import { getServerSession, type Session } from "next-auth";
import { NextResponse } from "next/server";
import type { Funcao } from "@prisma/client";
import { authOptions } from "@/lib/auth";

export type UsuarioSessao = Session["user"];

export class ErroHttp extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// ADMIN faz tudo o que o escritorio faz
export const ESCRITORIO: Funcao[] = ["ADMIN", "ESCRITORIO"];
export const QUALQUER: Funcao[] = ["ADMIN", "ESCRITORIO", "PORTARIA"];

/** Toda rota da equipe passa por aqui: sessao valida, conta ativa e funcao permitida. */
export async function exigirSessao(funcoes: Funcao[] = QUALQUER): Promise<UsuarioSessao> {
  const s = await getServerSession(authOptions);
  const u = s?.user;
  if (!u?.id || !u.ativo) throw new ErroHttp(401, "Sessão expirada. Entre de novo.");
  if (!funcoes.includes(u.funcao)) throw new ErroHttp(403, "Sem permissão para isto.");
  return u;
}

/** Tela Plataforma: so o dono, e ela nao mostra dado de empresa nenhuma. */
export async function exigirDono(): Promise<UsuarioSessao> {
  const u = await exigirSessao();
  if (!u.dono) throw new ErroHttp(403, "Sem permissão para isto.");
  return u;
}

/**
 * Empresa em que a acao vale. Escritorio e admin: sempre a sua. Porteiro: a
 * pedida, se ele atende; com uma empresa so, ela mesma.
 */
export function empresaAlvo(eu: UsuarioSessao, pedida: unknown): string {
  if (eu.funcao !== "PORTARIA") return eu.empresaId;
  const e = typeof pedida === "string" ? pedida : "";
  if (!e && eu.empresas.length === 1) return eu.empresas[0];
  if (!eu.empresas.includes(e)) throw new ErroHttp(403, "Escolha uma empresa que você atende.");
  return e;
}

/** Empresas que uma consulta enxerga: a pedida (conferida) ou todas as do usuario. */
export function empresasDaConsulta(eu: UsuarioSessao, pedida: string | null): string[] {
  return pedida ? [empresaAlvo(eu, pedida)] : eu.empresas;
}

/** Converte ErroHttp (e erros inesperados) em resposta JSON. */
export async function responder(fn: () => Promise<unknown>) {
  try {
    const r = await fn();
    return r instanceof NextResponse ? r : NextResponse.json(r ?? { ok: true });
  } catch (e) {
    if (e instanceof ErroHttp) return NextResponse.json({ erro: e.message }, { status: e.status });
    console.error(e);
    return NextResponse.json({ erro: "Erro inesperado. Tente de novo." }, { status: 500 });
  }
}
