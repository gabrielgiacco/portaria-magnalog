import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { abasDe, NOME_FUNCAO } from "@/lib/abas";
import { serializarEmpresa } from "@/lib/registro-servidor";
import { Abas } from "@/components/Abas";
import { BotaoSair } from "@/components/BotaoSair";
import { EquipeProvider } from "@/components/EquipeProvider";
import { ChatProvider } from "@/components/chat/ChatProvider";

export default async function EquipeLayout({ children }: { children: React.ReactNode }) {
  const s = await getServerSession(authOptions);
  if (!s?.user?.id || !s.user.ativo) redirect("/login");
  const empresa = await prisma.empresa.findUniqueOrThrow({ where: { id: s.user.empresaId } });
  const { id, nome, usuario, funcao, empresaId } = s.user;

  return (
    <EquipeProvider eu={{ id, nome, usuario, funcao, empresaId }} empresa={serializarEmpresa(empresa)}>
      <div className="faixa">
        <div className="mx-auto flex max-w-[980px] items-center justify-between gap-3 py-[14px]">
          <div>
            <h2 className="text-2xl">{empresa.nome}</h2>
            <div className="text-sm text-[#dfe7ff]">
              {nome} · {NOME_FUNCAO[funcao]}
            </div>
          </div>
          <BotaoSair />
        </div>
      </div>
      <ChatProvider>
        <Abas abas={abasDe(funcao).map(({ href, rotulo }) => ({ href, rotulo }))} />
        {children}
      </ChatProvider>
    </EquipeProvider>
  );
}
