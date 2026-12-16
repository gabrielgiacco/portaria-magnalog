import { exigirPagina } from "@/lib/pagina";
import { EmBreve } from "@/components/EmBreve";

export default async function Page() {
  await exigirPagina(["ADMIN", "ESCRITORIO"]);
  return <EmBreve titulo="Previstos do dia" etapa={3} />;
}
