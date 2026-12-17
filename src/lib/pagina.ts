import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import type { Funcao } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { inicioDe } from "@/lib/abas";

/** Para paginas (server components): sem login vai ao /login, sem permissao volta ao inicio. */
export async function exigirPagina(funcoes: Funcao[], so?: { dono: true }) {
  const s = await getServerSession(authOptions);
  const u = s?.user;
  if (!u?.id || !u.ativo) redirect("/login");
  if (!funcoes.includes(u.funcao) || (so?.dono && !u.dono)) redirect(inicioDe(u.funcao));
  return u;
}
