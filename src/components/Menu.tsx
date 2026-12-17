"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import type { Aba } from "@/lib/abas";
import { useChat } from "@/components/chat/ChatProvider";
import { useEntrada } from "@/components/entrada/EntradaProvider";

/**
 * Topo fino da equipe: botao ⋮ a esquerda (abre o menu lateral), nome da tela
 * e quem esta usando. A bolinha laranja no ⋮ avisa mensagem nova no chat.
 */
export function Topo({ abas, empresa, usuario }: { abas: Aba[]; empresa: string; usuario: string }) {
  const atual = usePathname();
  const { naoLidas } = useChat();
  const [aberto, setAberto] = useState(false);
  const aba = abas.find((a) => atual === a.href || atual.startsWith(a.href + "/"));

  // Trocou de tela: fecha o menu
  useEffect(() => {
    setAberto(false);
  }, [atual]);

  return (
    <>
      <header className="faixa sticky top-0 z-30">
        <div className="mx-auto flex max-w-[980px] items-center gap-3 py-2">
          <button
            type="button"
            aria-label={naoLidas > 0 ? `Abrir menu (${naoLidas} mensagens novas)` : "Abrir menu"}
            aria-expanded={aberto}
            onClick={() => setAberto(true)}
            className="relative h-11 w-11 flex-none rounded-[12px] bg-white/15 text-[26px] font-bold leading-none"
          >
            ⋮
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
      {aberto && <Gaveta abas={abas} atual={atual} empresa={empresa} usuario={usuario} naoLidas={naoLidas} onFechar={() => setAberto(false)} />}
    </>
  );
}

function Gaveta({
  abas,
  atual,
  empresa,
  usuario,
  naoLidas,
  onFechar,
}: {
  abas: Aba[];
  atual: string;
  empresa: string;
  usuario: string;
  naoLidas: number;
  onFechar: () => void;
}) {
  const { abrir } = useEntrada();

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && onFechar();
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, [onFechar]);

  const item = "flex min-h-[52px] w-full items-center gap-3 border-l-4 px-4 text-left text-[16px] font-semibold";
  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-[rgba(5,10,25,.55)]" onClick={onFechar} />
      <nav aria-label="Menu" className="absolute inset-y-0 left-0 flex w-[min(80vw,300px)] animate-[entrar_.18s_ease-out] flex-col overflow-y-auto bg-bg shadow-2xl">
        <div className="faixa flex items-center gap-3 py-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- icone fixo e pequeno */}
          <img src="/icons/icone.svg" alt="" className="h-11 w-11 flex-none" />
          <div className="min-w-0">
            <b className="block text-[18px]">Portaria AMG</b>
            <span className="block truncate text-[12px] text-[#dfe7ff]">
              {empresa} · {usuario}
            </span>
          </div>
        </div>

        {abas.map((a) => {
          const ativa = atual === a.href || atual.startsWith(a.href + "/");
          return (
            <Link
              key={a.href}
              href={a.href}
              onClick={onFechar}
              aria-current={ativa ? "page" : undefined}
              className={`${item} ${ativa ? "border-or bg-orb text-ort" : "border-transparent text-ink"}`}
            >
              <span className="w-6 text-center text-[18px]" aria-hidden>
                {a.icone}
              </span>
              {a.rotulo}
              {a.href === "/chat" && naoLidas > 0 && <Bolinha n={naoLidas} className="ml-auto" />}
            </Link>
          );
        })}
        <button
          type="button"
          className={`${item} border-transparent text-ink`}
          onClick={() => {
            onFechar();
            abrir();
          }}
        >
          <span className="w-6 text-center text-[18px] text-or" aria-hidden>
            ＋
          </span>
          Nova entrada
        </button>

        <button
          type="button"
          className={`${item} mt-auto border-t border-l-transparent border-t-ln text-rd`}
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <span className="w-6 text-center text-[18px]" aria-hidden>
            ⎋
          </span>
          Sair
        </button>
      </nav>
    </div>
  );
}

function Bolinha({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span className={`min-w-[20px] rounded-full bg-or px-[5px] text-center text-[12px] font-bold leading-[20px] text-white ${className}`}>
      {n > 99 ? "99+" : n}
    </span>
  );
}
