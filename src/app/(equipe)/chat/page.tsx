import { exigirPagina } from "@/lib/pagina";
import { ChatTela } from "@/components/chat/ChatTela";

export default async function Page() {
  await exigirPagina(["ADMIN", "ESCRITORIO", "PORTARIA"]);
  return <ChatTela />;
}
