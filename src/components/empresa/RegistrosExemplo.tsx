"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useEquipe } from "@/components/EquipeProvider";
import { useToast } from "@/components/ui/Toast";
import { msgErro } from "./util";

/** Aviso e limpeza dos registros de exemplo. Some quando nao ha nenhum. */
export function RegistrosExemplo() {
  const { ehEscritorio } = useEquipe();
  const avisar = useToast();
  const [total, setTotal] = useState(0);
  const [confirmando, setConfirmando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    api<{ total: number }>("/api/empresa/exemplos")
      .then((r) => setTotal(r.total))
      .catch(() => setTotal(0));
  }, []);

  async function apagar() {
    setSalvando(true);
    setErro("");
    try {
      const r = await api<{ apagados: number }>("/api/empresa/exemplos", { method: "DELETE" });
      avisar(r.apagados === 1 ? "1 exemplo apagado." : `${r.apagados} exemplos apagados.`);
      setTotal(0);
    } catch (e) {
      setErro(msgErro(e));
    } finally {
      setSalvando(false);
    }
  }

  if (total <= 0) return null;

  return (
    <>
      <p className="text-mu">
        {total === 1 ? "Existe 1 registro de exemplo (fictício)" : `Existem ${total} registros de exemplo (fictícios)`} para
        você ver como o sistema funciona. Eles aparecem com a etiqueta “exemplo” no pátio e no histórico.
      </p>
      {ehEscritorio &&
        (confirmando ? (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p className="font-semibold">
              {total === 1 ? "Apagar o exemplo?" : `Apagar os ${total} exemplos?`} Os registros reais não são afetados.
            </p>
            <button type="button" className="btn btn-r" onClick={apagar} disabled={salvando}>
              {salvando ? "Apagando…" : "Apagar"}
            </button>
            <button type="button" className="btn btn-g" onClick={() => setConfirmando(false)} disabled={salvando}>
              Cancelar
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn-r mt-3" onClick={() => setConfirmando(true)}>
            Apagar exemplos
          </button>
        ))}
      {erro && <p className="erro">{erro}</p>}
    </>
  );
}
