import type { Funcao } from "@prisma/client";

// Quais abas cada funcao enxerga. Esconder a aba e conforto; quem barra de
// verdade e o exigirSessao() de cada rota.
export const ABAS: { href: string; rotulo: string; funcoes: Funcao[] }[] = [
  // Como no artefato: o escritorio tambem registra entrada se precisar
  { href: "/entrada", rotulo: "Entrada", funcoes: ["ADMIN", "ESCRITORIO", "PORTARIA"] },
  { href: "/patio", rotulo: "Pátio", funcoes: ["ADMIN", "ESCRITORIO", "PORTARIA"] },
  { href: "/historico", rotulo: "Histórico", funcoes: ["ADMIN", "ESCRITORIO", "PORTARIA"] },
  { href: "/chat", rotulo: "Chat", funcoes: ["ADMIN", "ESCRITORIO", "PORTARIA"] },
  { href: "/agregados", rotulo: "Agregados", funcoes: ["ADMIN", "ESCRITORIO", "PORTARIA"] },
  { href: "/empresa", rotulo: "Empresa", funcoes: ["ADMIN", "ESCRITORIO", "PORTARIA"] },
  { href: "/usuarios", rotulo: "Usuários", funcoes: ["ADMIN"] },
];

export const abasDe = (f: Funcao) => ABAS.filter((a) => a.funcoes.includes(f));

/** Primeira tela depois do login: portaria cai na Entrada, escritorio no Patio. */
export const inicioDe = (f: Funcao) => (f === "PORTARIA" ? "/entrada" : "/patio");

export const NOME_FUNCAO: Record<Funcao, string> = {
  ADMIN: "Administrador",
  ESCRITORIO: "Escritório",
  PORTARIA: "Portaria",
};
