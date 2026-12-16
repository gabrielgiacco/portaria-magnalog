import { exigirPagina } from "@/lib/pagina";
import { prisma } from "@/lib/prisma";
import { PlacaCartaz } from "@/components/empresa/PlacaCartaz";

/** Cartaz para a parede da guarita. Fora do grupo (equipe): sem cabecalho nem abas. */
export default async function PlacaPage() {
  const eu = await exigirPagina(["ADMIN", "ESCRITORIO", "PORTARIA"]);
  const empresa = await prisma.empresa.findUnique({ where: { id: eu.empresaId } });
  return <PlacaCartaz nome={empresa?.nome ?? ""} />;
}
