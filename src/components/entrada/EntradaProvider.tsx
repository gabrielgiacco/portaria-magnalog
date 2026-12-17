"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { JanelaEntrada } from "./JanelaEntrada";

const Ctx = createContext<{ abrir: () => void; versao: number } | null>(null);

/**
 * A Nova entrada abre em janela por cima de qualquer tela (botao laranja do
 * Patio ou item do menu). `versao` sobe a cada entrada registrada, para o
 * Patio recarregar na hora em vez de esperar os 20 s.
 */
export function EntradaProvider({ children }: { children: React.ReactNode }) {
  const [aberta, setAberta] = useState(false);
  const [versao, setVersao] = useState(0);
  const abrir = useCallback(() => setAberta(true), []);
  const fechar = useCallback(() => setAberta(false), []);
  const salvou = useCallback(() => setVersao((v) => v + 1), []);
  const valor = useMemo(() => ({ abrir, versao }), [abrir, versao]);
  return (
    <Ctx.Provider value={valor}>
      {children}
      {aberta && <JanelaEntrada onFechar={fechar} onSalvou={salvou} />}
    </Ctx.Provider>
  );
}

export function useEntrada() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useEntrada fora do EntradaProvider");
  return c;
}
