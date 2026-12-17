import type { Funcao } from "@prisma/client";

export const USUARIO_RE = /^[a-z0-9._-]{3,30}$/;
export const SENHA_MIN = 8;
export const FUNCOES: Funcao[] = ["ADMIN", "ESCRITORIO", "PORTARIA"];

// Nunca devolver senhaHash
export const CAMPOS_USUARIO = { id: true, nome: true, usuario: true, funcao: true, ativo: true, criadoEm: true } as const;

// Aba Usuarios do admin (portaria compartilhada)

/** Quem tem acesso a empresa. Porteiro pode atender outras empresas tambem. */
export type MembroEquipe = {
  id: string;
  nome: string;
  usuario: string;
  funcao: Funcao;
  ativo: boolean;
  acesso: "APROVADO" | "SUSPENSO";
  /** Dias desde a ultima entrada ou saida registrada; null = nunca registrou */
  diasSemRegistro: number | null;
  /** Pedido de remocao deste admin, se houver (vale sozinho na data) */
  remocao: { id: string; venceEm: string; pedidoPor: string; pedidoPorId: string } | null;
};

export type PedidoAcesso = { vinculoId: string; nome: string; usuario: string; funcao: Funcao; pedidoEm: string };

export type RespostaEquipe = { equipe: MembroEquipe[]; pedidos: PedidoAcesso[]; admins: number };

// Tela Plataforma (dono): so nomes, nenhum dado de operacao das empresas
export type EmpresaPedida = { id: string; nome: string; pedidaEm: string; quem: { nome: string; usuario: string } | null };
export type PessoaEmpresa = { id: string; nome: string; funcao: Funcao };
export type EmpresaAtiva = { id: string; nome: string; pessoas: PessoaEmpresa[] };
export type RespostaPlataforma = { pedidas: EmpresaPedida[]; ativas: EmpresaAtiva[] };
