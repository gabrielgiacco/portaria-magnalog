import type { Funcao } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      nome: string;
      usuario: string;
      funcao: Funcao;
      empresaId: string;
      empresas: string[];
      dono: boolean;
      ativo: boolean;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    funcao?: Funcao;
    empresas?: string[];
    dono?: boolean;
    usuario?: string;
    ativo?: boolean;
  }
}
