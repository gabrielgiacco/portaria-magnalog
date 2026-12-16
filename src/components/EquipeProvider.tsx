"use client";

import { createContext, useContext } from "react";
import type { Funcao } from "@prisma/client";
import type { EmpresaDTO } from "@/lib/registro-tipos";
import { ToastProvider } from "@/components/ui/Toast";

export type Eu = { id: string; nome: string; usuario: string; funcao: Funcao; empresaId: string };

const Ctx = createContext<{ eu: Eu; empresa: EmpresaDTO } | null>(null);

/**
 * Quem esta usando e a empresa dele, carregados pelo layout no servidor.
 * Depois de mudar a empresa (regras, setores, liberacao), chamar
 * router.refresh() para o layout reler.
 */
export function EquipeProvider({ eu, empresa, children }: { eu: Eu; empresa: EmpresaDTO; children: React.ReactNode }) {
  return (
    <Ctx.Provider value={{ eu, empresa }}>
      <ToastProvider>{children}</ToastProvider>
    </Ctx.Provider>
  );
}

export function useEquipe() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useEquipe fora do EquipeProvider");
  const ehEscritorio = c.eu.funcao === "ADMIN" || c.eu.funcao === "ESCRITORIO";
  return { ...c, ehEscritorio };
}
