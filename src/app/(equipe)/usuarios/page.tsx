import { exigirPagina } from "@/lib/pagina";
import { GestaoUsuarios } from "@/components/usuarios/GestaoUsuarios";

export default async function UsuariosPage() {
  const eu = await exigirPagina(["ADMIN"]);
  return <GestaoUsuarios meuId={eu.id} />;
}
