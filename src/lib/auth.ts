import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import type { Funcao } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { bloqueado, extrairIp, registrarTentativa, MENSAGEM_BLOQUEIO } from "@/lib/rate-limit";
import { carregarAcesso, type EstadoAcesso } from "@/lib/acesso-servidor";

// Mensagens do login para quem acertou a senha mas nao pode entrar. PARADA e
// codigo: a tela de login mostra o texto e o botao de pedir liberacao de novo.
const RECUSA: Record<Exclude<EstadoAcesso, "OK">, string> = {
  DESATIVADO: "Usuário desativado. Fale com o administrador.",
  AGUARDANDO: "Seu cadastro está aguardando a aprovação do administrador da empresa.",
  PARADA: "PARADA",
  SEM_ACESSO: "Sua conta não tem acesso a nenhuma empresa. Fale com o administrador.",
};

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
        await registrarTentativa("LOGIN", usuario, ip, ok);
        if (!u || !ok) return null;
        let a;
        try {
          a = await carregarAcesso(u.id);
        } catch (err) {
          // O next-auth repassa a tela so o error.message: erro sem texto
          // aparecia como "undefined". Fica no log e vira aviso legivel.
          console.error("[auth] falha ao carregar o acesso no login:", err);
          throw new Error("Não foi possível entrar agora. Tente de novo em instantes.");
        }
        if (a.estado !== "OK") throw new Error(RECUSA[a.estado]);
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
      let a;
      try {
        a = await carregarAcesso(token.sub);
      } catch (err) {
        // Falha momentanea do banco nao pode derrubar a sessao (mesma licao do TMS)
        console.error("[auth] falha ao reler usuario:", (err as Error)?.message);
        return token;
      }
      const u = a.usuario;
      if (!u) {
        token.ativo = false;
        return token;
      }
      token.name = u.nome;
      token.funcao = u.funcao;
      token.empresas = a.empresas;
      token.dono = u.dono;
      token.usuario = u.usuario;
      // Sem empresa aprovada (aguardando, parado, removido) a sessao para de valer
      token.ativo = a.estado === "OK";
      return token;
    },
    async session({ session, token }) {
      session.user = {
        id: token.sub as string,
        nome: (token.name as string) || "",
        usuario: token.usuario as string,
        funcao: token.funcao as Funcao,
        // Escritorio e admin tem uma empresa so; o porteiro, as que atende
        empresas: token.empresas ?? [],
        empresaId: token.empresas?.[0] ?? "",
        dono: token.dono === true,
        ativo: token.ativo !== false && !!token.empresas?.length,
      };
      return session;
    },
  },
  pages: { signIn: "/login", error: "/login" },
};
