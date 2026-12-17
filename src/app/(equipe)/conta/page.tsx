import { exigirPagina } from "@/lib/pagina";
import { MinhaConta } from "@/components/conta/MinhaConta";

export default async function Page() {
  await exigirPagina(["PORTARIA"]);
  return <MinhaConta />;
}
