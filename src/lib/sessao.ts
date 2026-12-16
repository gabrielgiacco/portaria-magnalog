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
