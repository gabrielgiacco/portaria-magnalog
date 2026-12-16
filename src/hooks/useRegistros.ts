"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import type { RegistroDTO } from "@/lib/registro-tipos";

const INTERVALO_MS = 20_000;

/**
 * Lista de registros que se atualiza sozinha a cada 20 s (e ao voltar para a
 * aba). Sem websocket: a Vercel nao segura conexao aberta.
 *   useRegistros({ escopo: "patio" })   -> quem esta dentro
 *   useRegistros({ desde: date })        -> historico a partir da data
 */
export function useRegistros(filtro: { escopo: "patio" } | { desde: Date }) {
  const [lista, setLista] = useState<RegistroDTO[] | null>(null);
  const [erro, setErro] = useState("");
  const url = "escopo" in filtro ? "/api/registros?escopo=patio" : `/api/registros?desde=${encodeURIComponent(filtro.desde.toISOString())}`;
  const vivo = useRef(true);

  const recarregar = useCallback(async () => {
    try {
      const l = await api<RegistroDTO[]>(url);
      if (vivo.current) {
        setLista(l);
        setErro("");
      }
    } catch (e) {
      if (vivo.current) setErro((e as Error).message);
    }
  }, [url]);

  useEffect(() => {
    vivo.current = true;
    setLista(null);
    recarregar();
    const t = setInterval(() => document.visibilityState === "visible" && recarregar(), INTERVALO_MS);
    const ver = () => document.visibilityState === "visible" && recarregar();
    document.addEventListener("visibilitychange", ver);
    return () => {
      vivo.current = false;
      clearInterval(t);
      document.removeEventListener("visibilitychange", ver);
    };
  }, [recarregar]);

  return { lista, erro, recarregar };
}
