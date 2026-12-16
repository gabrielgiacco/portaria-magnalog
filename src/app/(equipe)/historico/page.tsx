import { exigirPagina } from "@/lib/pagina";
import { EmBreve } from "@/components/EmBreve";

export default async function Page() {
  await exigirPagina(["ADMIN", "ESCRITORIO", "PORTARIA"]);
  return <EmBreve titulo="Histórico" etapa={2} />;
}
