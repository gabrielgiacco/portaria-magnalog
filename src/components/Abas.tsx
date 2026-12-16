"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Abas({ abas }: { abas: { href: string; rotulo: string }[] }) {
  const atual = usePathname();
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
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
