import type { Funcao } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      nome: string;
      usuario: string;
      funcao: Funcao;
      empresaId: string;
      ativo: boolean;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    funcao?: Funcao;
    empresaId?: string;
    usuario?: string;
    ativo?: boolean;
  }
}
