import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import type { Funcao } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { bloqueado, extrairIp, registrarTentativa, MENSAGEM_BLOQUEIO } from "@/lib/rate-limit";

// Reduzido de tms-magnalog/src/lib/authOptions.ts: so usuario e senha, sem Google.

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        usuario: { label: "Usuário", type: "text" },
        senha: { label: "Senha", type: "password" },
      },
      async authorize(credentials, req) {
        const usuario = String(credentials?.usuario || "").trim().toLowerCase();
        const senha = String(credentials?.senha || "");
        if (!usuario || !senha) return null;
        const ip = extrairIp(req?.headers as Record<string, unknown> | undefined);

        // Freio antes do bcrypt: sem isto o custo 12 e so atraso, nao limite
        if (await bloqueado("LOGIN", usuario, ip)) throw new Error(MENSAGEM_BLOQUEIO);

        const u = await prisma.usuario.findUnique({ where: { usuario } });
        const ok = !!u && (await bcrypt.compare(senha, u.senhaHash));
        await registrarTentativa("LOGIN", usuario, ip, ok && !!u?.ativo);
        if (!u || !ok) return null;
        if (!u.ativo) throw new Error("Usuário desativado. Fale com o administrador.");
        return { id: u.id, name: u.nome };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    // Cobre um turno inteiro. Revogar nao depende disto: o jwt abaixo rele `ativo`.
    maxAge: 12 * 60 * 60,
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.sub = user.id;
      if (!token.sub) return token;
      let u;
      try {
        u = await prisma.usuario.findUnique({ where: { id: token.sub } });
      } catch (err) {
        // Falha momentanea do banco nao pode derrubar a sessao (mesma licao do TMS)
        console.error("[auth] falha ao reler usuario:", (err as Error)?.message);
        return token;
      }
      if (!u) {
        token.ativo = false;
        return token;
      }
      token.name = u.nome;
      token.funcao = u.funcao;
      token.empresaId = u.empresaId;
      token.usuario = u.usuario;
      token.ativo = u.ativo;
      return token;
    },
    async session({ session, token }) {
      session.user = {
        id: token.sub as string,
        nome: (token.name as string) || "",
        usuario: token.usuario as string,
        funcao: token.funcao as Funcao,
        empresaId: token.empresaId as string,
        ativo: token.ativo !== false,
      };
      return session;
    },
  },
  pages: { signIn: "/login", error: "/login" },
};
