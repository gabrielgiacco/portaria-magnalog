import { withAuth } from "next-auth/middleware";

// Barra quem nao entrou nas telas da equipe. A permissao fina (funcao, empresa)
// e conferida em cada pagina por exigirPagina() e em cada rota por exigirSessao().
export default withAuth({ pages: { signIn: "/login" } });

// Ficam de fora: login, consulta do motorista, a API inteira (cada rota responde
// 401 em JSON por conta propria) e arquivos estaticos.
export const config = {
  matcher: ["/((?!login|cadastro|motorista|api/|_next|favicon.ico|icons|manifest.webmanifest|sw.js).*)"],
};
