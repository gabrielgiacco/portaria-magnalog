import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { abasDe, NOME_FUNCAO } from "@/lib/abas";
import { Abas } from "@/components/Abas";
import { BotaoSair } from "@/components/BotaoSair";

export default async function EquipeLayout({ children }: { children: React.ReactNode }) {
  const s = await getServerSession(authOptions);
  if (!s?.user?.id || !s.user.ativo) redirect("/login");
  const empresa = await prisma.empresa.findUnique({ where: { id: s.user.empresaId }, select: { nome: true } });

  return (
    <>
      <div className="faixa">
        <div className="mx-auto flex max-w-[980px] items-center justify-between gap-3 py-[14px]">
          <div>
            <h2 className="text-2xl">{empresa?.nome ?? "—"}</h2>
            <div className="text-sm text-[#dfe7ff]">
              {s.user.nome} · {NOME_FUNCAO[s.user.funcao]}
            </div>
          </div>
          <BotaoSair />
        </div>
      </div>
      <Abas abas={abasDe(s.user.funcao).map(({ href, rotulo }) => ({ href, rotulo }))} />
      {children}
    </>
  );
}
