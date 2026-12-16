"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useChat } from "@/components/chat/ChatProvider";

export function Abas({ abas }: { abas: { href: string; rotulo: string }[] }) {
  const atual = usePathname();
  const { naoLidas } = useChat();
  return (
    <nav className="sticky top-0 z-20 border-b border-ln bg-bg px-[max(4vw,16px)]">
      <div className="mx-auto flex w-full max-w-[980px] overflow-x-auto">
        {abas.map((a) => {
          const ativa = atual === a.href || atual.startsWith(a.href + "/");
          return (
            <Link
              key={a.href}
              href={a.href}
              aria-current={ativa ? "page" : undefined}
              className={`flex min-h-[52px] flex-1 items-center justify-center whitespace-nowrap border-b-[3px] px-2 font-semibold ${
                ativa ? "border-or text-ink" : "border-transparent text-mu"
              }`}
            >
              {a.rotulo}
              {a.href === "/chat" && naoLidas > 0 && (
                <span
                  className="ml-[6px] min-w-[22px] rounded-full bg-or px-[6px] text-center text-[13px] leading-[22px] text-white"
                  aria-label={`${naoLidas} não lidas`}
                >
                  {naoLidas > 99 ? "99+" : naoLidas}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
