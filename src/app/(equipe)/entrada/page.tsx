import { Suspense } from "react";
import { exigirPagina } from "@/lib/pagina";
import { Entrada } from "@/components/entrada/Entrada";

export default async function Page() {
  await exigirPagina(["ADMIN", "ESCRITORIO", "PORTARIA"]);
  // useSearchParams (modo edicao) exige o limite de Suspense no Next 14.
  return (
    <Suspense fallback={null}>
      <Entrada />
    </Suspense>
  );
}
