import type { Funcao } from "@prisma/client";

// Telas do menu (⋮) por funcao. Esconder o item e conforto; quem barra de
// verdade e o exigirSessao() de cada rota. A Nova entrada nao e tela: abre em
// janela por cima (botao laranja do Patio ou item do menu).
export const ABAS: { href: string; rotulo: string; icone: string; funcoes: Funcao[] }[] = [
  { href: "/patio", rotulo: "Pátio", icone: "▣", funcoes: ["ADMIN", "ESCRITORIO", "PORTARIA"] },
  { href: "/historico", rotulo: "Histórico", icone: "☰", funcoes: ["ADMIN", "ESCRITORIO", "PORTARIA"] },
  { href: "/chat", rotulo: "Chat", icone: "✉", funcoes: ["ADMIN", "ESCRITORIO", "PORTARIA"] },
  { href: "/agregados", rotulo: "Agregados", icone: "★", funcoes: ["ADMIN", "ESCRITORIO", "PORTARIA"] },
  { href: "/empresa", rotulo: "Empresa", icone: "⚙", funcoes: ["ADMIN", "ESCRITORIO", "PORTARIA"] },
  { href: "/usuarios", rotulo: "Usuários", icone: "☺", funcoes: ["ADMIN"] },
];

export type Aba = Omit<(typeof ABAS)[number], "funcoes">;

export const abasDe = (f: Funcao): Aba[] => ABAS.filter((a) => a.funcoes.includes(f)).map(({ funcoes: _f, ...a }) => a);

/** Primeira tela depois do login: todos caem no Patio. */
export const inicioDe = (_f: Funcao) => "/patio";

export const NOME_FUNCAO: Record<Funcao, string> = {
  ADMIN: "Administrador",
  ESCRITORIO: "Escritório",
  PORTARIA: "Portaria",
};
