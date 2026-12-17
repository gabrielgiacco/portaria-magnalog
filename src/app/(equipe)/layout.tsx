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
import { AvisoRemocao } from "@/components/usuarios/AvisoRemocao";

export default async function EquipeLayout({ children }: { children: React.ReactNode }) {
  const s = await getServerSession(authOptions);
  if (!s?.user?.id || !s.user.ativo) redirect("/login");
  const { id, nome, usuario, funcao, empresaId, empresas: ids, dono } = s.user;
  const [empresas, remocao] = await Promise.all([
    prisma.empresa.findMany({ where: { id: { in: ids } }, orderBy: { nome: "asc" } }),
    funcao === "ADMIN" ? prisma.remocaoAdmin.findFirst({ where: { alvoId: id, status: "PENDENTE" } }) : null,
  ]);

  return (
    <EquipeProvider eu={{ id, nome, usuario, funcao, empresaId, dono }} empresas={empresas.map(serializarEmpresa)}>
      <ChatProvider>
        <EntradaProvider>
          <Moldura
            abas={abasDe(funcao, dono)}
            empresa={empresas.map((e) => e.nome).join(" · ")}
            usuario={`${nome} (${NOME_FUNCAO[funcao]})`}
          >
            {remocao && <AvisoRemocao id={remocao.id} pedidoPor={remocao.pedidoPor} venceEm={remocao.venceEm.toISOString()} />}
            {children}
          </Moldura>
        </EntradaProvider>
      </ChatProvider>
    </EquipeProvider>
  );
}
