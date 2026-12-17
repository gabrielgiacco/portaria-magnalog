import { exigirPagina } from "@/lib/pagina";
import { AgregadosTela } from "@/components/agregados/AgregadosTela";

export default async function Page() {
  await exigirPagina(["ADMIN", "ESCRITORIO", "PORTARIA"]);
  return <AgregadosTela />;
}
