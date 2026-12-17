"use client";

import { createContext, useContext } from "react";
import type { Funcao } from "@prisma/client";
import type { EmpresaDTO } from "@/lib/registro-tipos";
import { ToastProvider } from "@/components/ui/Toast";

export type Eu = { id: string; nome: string; usuario: string; funcao: Funcao; empresaId: string; dono: boolean };

const Ctx = createContext<{ eu: Eu; empresas: EmpresaDTO[] } | null>(null);

/**
 * Quem esta usando e as empresas dele, carregados pelo layout no servidor.
 * Escritorio e admin tem uma empresa so; o porteiro, as que atende. Depois de
 * mudar a empresa (regras, setores, liberacao), chamar router.refresh() para
 * o layout reler.
 */
export function EquipeProvider({ eu, empresas, children }: { eu: Eu; empresas: EmpresaDTO[]; children: React.ReactNode }) {
  return (
    <Ctx.Provider value={{ eu, empresas }}>
      <ToastProvider>{children}</ToastProvider>
    </Ctx.Provider>
  );
}

export function useEquipe() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useEquipe fora do EquipeProvider");
  const { eu, empresas } = c;
  const ehEscritorio = eu.funcao === "ADMIN" || eu.funcao === "ESCRITORIO";
  // A empresa "da casa": a unica do escritorio, ou a primeira do porteiro
  const empresa = empresas.find((e) => e.id === eu.empresaId) ?? empresas[0];
  const empresaDe = (id: string) => empresas.find((e) => e.id === id) ?? empresa;
  return { eu, empresas, empresa, empresaDe, varias: empresas.length > 1, ehEscritorio };
}
