import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { inicioDe } from "@/lib/abas";

export default async function Inicio() {
  const s = await getServerSession(authOptions);
  if (!s?.user?.id || !s.user.ativo) redirect("/login");
  redirect(inicioDe(s.user.funcao));
}
