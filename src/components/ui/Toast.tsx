"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";

const Ctx = createContext<(texto: string) => void>(() => {});

/** Aviso curto no rodape ("Saída registrada às 14:05."). */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [texto, setTexto] = useState("");
  const t = useRef<ReturnType<typeof setTimeout>>();
  const mostrar = useCallback((s: string) => {
    setTexto(s);
    clearTimeout(t.current);
    t.current = setTimeout(() => setTexto(""), 3400);
  }, []);
  return (
    <Ctx.Provider value={mostrar}>
      {children}
      {texto && (
        <div
          role="status"
          className="fixed bottom-[22px] left-1/2 z-[60] w-max max-w-[90vw] -translate-x-1/2 rounded-xl bg-ink px-[18px] py-3 font-semibold text-bg"
        >
          {texto}
        </div>
      )}
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
