import { exigirPagina } from "@/lib/pagina";
import { PatioTela } from "@/components/patio/PatioTela";

export default async function Page() {
  await exigirPagina(["ADMIN", "ESCRITORIO", "PORTARIA"]);
  return <PatioTela />;
}
