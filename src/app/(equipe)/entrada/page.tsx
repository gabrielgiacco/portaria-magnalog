import { exigirPagina } from "@/lib/pagina";
import { EmBreve } from "@/components/EmBreve";

export default async function Page() {
  await exigirPagina(["ADMIN", "PORTARIA"]);
  return <EmBreve titulo="Nova entrada" etapa={2} />;
}
