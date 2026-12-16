"use client";

import { useEffect } from "react";

/**
 * Folha que sobe de baixo (no computador vira janela no centro). Fecha com o
 * X, tocando fora ou com Esc. Usada para detalhe, liberacao, saida etc.
 */
export function Folha({ aberta, onFechar, children }: { aberta: boolean; onFechar: () => void; children: React.ReactNode }) {
  useEffect(() => {
    if (!aberta) return;
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && onFechar();
    document.addEventListener("keydown", tecla);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", tecla);
      document.body.style.overflow = "";
    };
  }, [aberta, onFechar]);

  if (!aberta) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center">
      <div className="absolute inset-0 bg-[rgba(5,10,25,.55)]" onClick={onFechar} />
      <div
        role="dialog"
        aria-modal="true"
        className="relative max-h-[92vh] w-full max-w-[640px] animate-[subir_.2s_ease-out] overflow-auto rounded-t-[20px] bg-bg px-4 pb-7 pt-[62px] md:rounded-[20px] md:px-6 md:pt-16"
      >
        <button
          onClick={onFechar}
          aria-label="Fechar"
          className="absolute right-[10px] top-[10px] z-[2] h-11 w-11 rounded-full bg-pn text-[26px] leading-none"
        >
          ×
        </button>
        {children}
      </div>
    </div>
  );
}
