export { default } from "next-auth/middleware";

// Barra quem nao entrou. A permissao fina (funcao, empresa) e conferida em cada
// rota por exigirSessao(); isto aqui so evita abrir tela sem login.
// Ficam de fora: login, consulta do motorista, NextAuth e arquivos estaticos.
export const config = {
  matcher: ["/((?!login|motorista|api/auth|api/motorista|_next|favicon.ico|icons|manifest.webmanifest|sw.js).*)"],
};
