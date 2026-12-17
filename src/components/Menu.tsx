"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  BadgeCheck, Building2, History, LayoutGrid, LogOut, MessageCircle, MoreVertical, PanelLeftClose, PanelLeftOpen, Plus, ShieldCheck, UserRound, Users,
  type LucideIcon,
} from "lucide-react";
import type { Aba } from "@/lib/abas";
import { useChat } from "@/components/chat/ChatProvider";
import { useEntrada } from "@/components/entrada/EntradaProvider";

const ICONES: Record<string, LucideIcon> = {
  "/patio": LayoutGrid,
  "/historico": History,
  "/chat": MessageCircle,
  "/agregados": BadgeCheck,
  "/empresa": Building2,
  "/usuarios": Users,
  "/conta": UserRound,
  "/plataforma": ShieldCheck,
};
const CHAVE_LARGO = "pm.menu.largo";

type Props = { abas: Aba[]; empresa: string; usuario: string; children: React.ReactNode };

/**
 * Moldura das telas da equipe.
 *   Computador (md+): barra lateral fixa so com icones; um clique expande e
 *   mostra os nomes (a escolha fica salva no navegador).
 *   Celular: topo fino com o botao ⋮, que abre o menu por cima.
 */
export function Moldura({ abas, empresa, usuario, children }: Props) {
  const atual = usePathname();
  const { naoLidas } = useChat();
  const { abrir } = useEntrada();
  const [gaveta, setGaveta] = useState(false);
  const [largo, setLargo] = useState(false);
  const aba = abas.find((a) => ativa(atual, a.href));

  useEffect(() => {
    setLargo(localStorage.getItem(CHAVE_LARGO) === "1");
  }, []);
  // Trocou de tela: fecha o menu do celular
  useEffect(() => {
    setGaveta(false);
  }, [atual]);

  function alternar() {
    setLargo((v) => {
      localStorage.setItem(CHAVE_LARGO, v ? "0" : "1");
      return !v;
    });
  }

  const lista = { abas, atual, naoLidas };
  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col bg-bl text-white transition-[width] duration-200 md:flex ${largo ? "w-[232px]" : "w-[72px]"}`}
      >
        <Marca empresa={empresa} usuario={usuario} largo={largo} />
        <button
          type="button"
          onClick={alternar}
          aria-expanded={largo}
          title={largo ? "Recolher menu" : "Mostrar nomes"}
          className={`${ITEM} min-h-[44px] border-b border-white/15 text-[14px] text-[#dfe7ff] hover:bg-white/10`}
        >
          {largo ? <PanelLeftClose size={22} className="flex-none" /> : <PanelLeftOpen size={22} className="flex-none" />}
          {largo && <span>Recolher menu</span>}
        </button>
        <Itens {...lista} largo={largo} />
      </aside>

      <div className={`transition-[padding] duration-200 ${largo ? "md:pl-[232px]" : "md:pl-[72px]"}`}>
        <header className="faixa sticky top-0 z-20">
          <div className="mx-auto flex max-w-[980px] items-center gap-3 py-2">
            <button
              type="button"
              aria-label={naoLidas > 0 ? `Abrir menu (${naoLidas} mensagens novas)` : "Abrir menu"}
              aria-expanded={gaveta}
              onClick={() => setGaveta(true)}
              className="relative grid h-11 w-11 flex-none place-items-center rounded-[12px] bg-white/15 md:hidden"
            >
              <MoreVertical size={24} />
              {naoLidas > 0 && <Bolinha n={naoLidas} className="absolute -right-1 -top-1" />}
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-[20px] leading-tight">{aba?.rotulo ?? "Portaria AMG"}</h1>
              <p className="truncate text-[12px] text-[#dfe7ff]">
                {empresa} · {usuario}
              </p>
            </div>
          </div>
        </header>
        <div className="pb-24">{children}</div>
      </div>

      <button
        type="button"
        onClick={abrir}
        className="btn btn-o fixed bottom-4 right-4 z-20 min-h-[54px] rounded-full px-6 text-[18px] shadow-[0_6px_16px_rgba(232,89,12,.45)]"
      >
        <Plus size={20} strokeWidth={3} /> Entrada
      </button>

      {gaveta && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-[rgba(5,10,25,.55)]" onClick={() => setGaveta(false)} />
          <nav aria-label="Menu" className="absolute inset-y-0 left-0 flex w-[min(80vw,300px)] animate-[entrar_.18s_ease-out] flex-col bg-bl text-white shadow-2xl">
            <Marca empresa={empresa} usuario={usuario} largo />
            <Itens {...lista} largo onFechar={() => setGaveta(false)} />
          </nav>
        </div>
      )}
    </>
  );
}

const ITEM = "flex min-h-[52px] w-full items-center gap-3 px-[25px] text-left text-[16px] font-semibold";

const ativa = (atual: string, href: string) => atual === href || atual.startsWith(href + "/");

function Marca({ empresa, usuario, largo }: { empresa: string; usuario: string; largo: boolean }) {
  return (
    <div className={`flex min-h-[72px] items-center gap-3 border-b border-white/15 ${largo ? "px-4" : "justify-center"}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- icone fixo e pequeno */}
      <img src="/icons/icone.svg" alt="Portaria AMG" className="h-10 w-10 flex-none rounded-[10px]" />
      {largo && (
        <div className="min-w-0">
          <b className="block text-[17px]">Portaria AMG</b>
          <span className="block truncate text-[12px] text-[#dfe7ff]">
            {empresa} · {usuario}
          </span>
        </div>
      )}
    </div>
  );
}

/** Lista do menu. Recolhido (largo = false) mostra so os icones, com o nome no title. */
function Itens({
  abas,
  atual,
  naoLidas,
  largo,
  onFechar,
}: {
  abas: Aba[];
  atual: string;
  naoLidas: number;
  largo: boolean;
  onFechar?: () => void;
}) {
  return (
    <nav aria-label="Telas" className="flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden py-2">
      {abas.map((a) => {
        const Icone = ICONES[a.href] ?? LayoutGrid;
        const sel = ativa(atual, a.href);
        const chat = a.href === "/chat" && naoLidas > 0;
        return (
          <Link
            key={a.href}
            href={a.href}
            onClick={onFechar}
            title={a.rotulo}
            aria-current={sel ? "page" : undefined}
            className={`${ITEM} relative ${sel ? "bg-white/15 shadow-[inset_4px_0_0_#e8590c]" : "text-[#dfe7ff] hover:bg-white/10"}`}
          >
            <Icone size={22} className="flex-none" />
            {largo && <span className="truncate">{a.rotulo}</span>}
            {chat && <Bolinha n={naoLidas} className={largo ? "ml-auto" : "absolute left-[38px] top-[8px]"} />}
          </Link>
        );
      })}
      <button type="button" title="Sair" onClick={() => signOut({ callbackUrl: "/login" })} className={`${ITEM} mt-auto text-[#ffb4ab] hover:bg-white/10`}>
        <LogOut size={22} className="flex-none" />
        {largo && <span>Sair</span>}
      </button>
    </nav>
  );
}

function Bolinha({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span className={`min-w-[20px] rounded-full bg-or px-[5px] text-center text-[12px] font-bold leading-[20px] text-white ${className}`}>
      {n > 99 ? "99+" : n}
    </span>
  );
}
