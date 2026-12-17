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
  const { id, nome, usuario, funcao, empresaId, empresas: ids, dono } = s.user;
  const empresas = await prisma.empresa.findMany({ where: { id: { in: ids } }, orderBy: { nome: "asc" } });

  return (
    <EquipeProvider eu={{ id, nome, usuario, funcao, empresaId, dono }} empresas={empresas.map(serializarEmpresa)}>
      <ChatProvider>
        <EntradaProvider>
          <Moldura
            abas={abasDe(funcao, dono)}
            empresa={empresas.map((e) => e.nome).join(" · ")}
            usuario={`${nome} (${NOME_FUNCAO[funcao]})`}
          >
            {children}
          </Moldura>
        </EntradaProvider>
      </ChatProvider>
    </EquipeProvider>
  );
}
