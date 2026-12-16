import { exigirPagina } from "@/lib/pagina";
import { HistoricoTela } from "@/components/historico/HistoricoTela";

export default async function Page() {
  await exigirPagina(["ADMIN", "ESCRITORIO", "PORTARIA"]);
  return <HistoricoTela />;
}
