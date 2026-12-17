import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { abasDe, NOME_FUNCAO } from "@/lib/abas";
import { serializarEmpresa } from "@/lib/registro-servidor";
import { Moldura } from "@/components/Menu";
import { EquipeProvider } from "@/components/EquipeProvider";
import { ChatProvider } from "@/components/chat/ChatProvider";
import { EntradaProvider } from "@/components/entrada/EntradaProvider";

export default async function EquipeLayout({ children }: { children: React.ReactNode }) {
  const s = await getServerSession(authOptions);
  if (!s?.user?.id || !s.user.ativo) redirect("/login");
  const empresa = await prisma.empresa.findUniqueOrThrow({ where: { id: s.user.empresaId } });
  const { id, nome, usuario, funcao, empresaId } = s.user;

  return (
    <EquipeProvider eu={{ id, nome, usuario, funcao, empresaId }} empresa={serializarEmpresa(empresa)}>
      <ChatProvider>
        <EntradaProvider>
          <Moldura abas={abasDe(funcao)} empresa={empresa.nome} usuario={`${nome} (${NOME_FUNCAO[funcao]})`}>
            {children}
          </Moldura>
        </EntradaProvider>
      </ChatProvider>
    </EquipeProvider>
  );
}
