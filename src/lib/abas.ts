import type { Funcao } from "@prisma/client";

const DO_ESCRITORIO: Funcao[] = ["ADMIN", "ESCRITORIO"];
const TODOS: Funcao[] = ["ADMIN", "ESCRITORIO", "PORTARIA"];

// Telas do menu por funcao. Esconder o item e conforto; quem barra de verdade
// e o exigirSessao() de cada rota. O porteiro so ve o patio (quem ainda esta
// dentro), o chat e a propria conta. A Nova entrada nao e tela: abre em janela
// pelo botao laranja.
export const ABAS: { href: string; rotulo: string; funcoes: Funcao[]; dono?: true }[] = [
  { href: "/patio", rotulo: "Pátio", funcoes: TODOS },
  { href: "/historico", rotulo: "Histórico", funcoes: DO_ESCRITORIO },
  { href: "/chat", rotulo: "Chat", funcoes: TODOS },
  { href: "/agregados", rotulo: "Agregados", funcoes: DO_ESCRITORIO },
  { href: "/empresa", rotulo: "Empresa", funcoes: DO_ESCRITORIO },
  { href: "/usuarios", rotulo: "Usuários", funcoes: ["ADMIN"] },
  { href: "/conta", rotulo: "Minha conta", funcoes: ["PORTARIA"] },
  { href: "/plataforma", rotulo: "Plataforma", funcoes: TODOS, dono: true },
];

export type Aba = { href: string; rotulo: string };

export const abasDe = (f: Funcao, dono = false): Aba[] =>
  ABAS.filter((a) => a.funcoes.includes(f) && (!a.dono || dono)).map(({ href, rotulo }) => ({ href, rotulo }));

/** Primeira tela depois do login: todos caem no Patio. */
export const inicioDe = (_f: Funcao) => "/patio";

export const NOME_FUNCAO: Record<Funcao, string> = {
  ADMIN: "Administrador",
  ESCRITORIO: "Escritório",
  PORTARIA: "Portaria",
};
