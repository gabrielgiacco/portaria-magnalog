import type { Funcao } from "@prisma/client";

export const USUARIO_RE = /^[a-z0-9._-]{3,30}$/;
export const SENHA_MIN = 8;
export const FUNCOES: Funcao[] = ["ADMIN", "ESCRITORIO", "PORTARIA"];

// Nunca devolver senhaHash
export const CAMPOS_USUARIO = { id: true, nome: true, usuario: true, funcao: true, ativo: true, criadoEm: true } as const;
