import { exigirPagina } from "@/lib/pagina";
import { PlacaCartaz } from "@/components/empresa/PlacaCartaz";

/** Cartaz para a parede da guarita. Fora do grupo (equipe): sem cabecalho nem abas. */
export default async function PlacaPage() {
  await exigirPagina(["ADMIN", "ESCRITORIO"]);
  return <PlacaCartaz />;
}
