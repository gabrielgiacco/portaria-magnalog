"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

/** Busca as sugestoes da url (null = nada a buscar), esperando o porteiro parar de digitar. */
export function useSugestoes<T>(url: string | null): T[] {
  const [lista, setLista] = useState<T[]>([]);
  useEffect(() => {
    if (!url) {
      setLista([]);
      return;
    }
    let vivo = true;
    const t = setTimeout(() => {
      api<T[]>(url)
        .then((r) => {
          if (vivo) setLista(r);
        })
        .catch(() => {});
    }, 200);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [url]);
  return lista;
}

/**
 * Lista que abre embaixo do campo. pointerDown com preventDefault mantem o
 * foco no campo, para o toque na sugestao nao fechar a lista antes do clique.
 */
export function ListaSugestoes<T>({
  itens,
  chave,
  onEscolher,
  children,
  className = "inset-x-0",
}: {
  itens: T[];
  className?: string;
  chave: (i: T) => string;
  onEscolher: (i: T) => void;
  children: (i: T) => React.ReactNode;
}) {
  if (!itens.length) return null;
  return (
    <ul
      role="listbox"
      className={`absolute ${className} top-full z-20 mt-1 max-h-[300px] overflow-auto rounded-[12px] border border-ln bg-bg shadow-lg`}
    >
      {itens.map((i) => (
        <li key={chave(i)} role="option" aria-selected={false}>
          <button
            type="button"
            className="block min-h-[52px] w-full border-b border-ln px-3 py-2 text-left text-ink last:border-b-0 hover:bg-orb"
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => onEscolher(i)}
          >
            {children(i)}
          </button>
        </li>
      ))}
    </ul>
  );
}
