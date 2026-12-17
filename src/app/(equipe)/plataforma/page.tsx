import { exigirPagina } from "@/lib/pagina";
import { Plataforma } from "@/components/plataforma/Plataforma";

export default async function Page() {
  await exigirPagina(["ADMIN", "ESCRITORIO", "PORTARIA"], { dono: true });
  return <Plataforma />;
}
