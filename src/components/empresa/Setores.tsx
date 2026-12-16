"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useEquipe } from "@/components/EquipeProvider";
import { useToast } from "@/components/ui/Toast";
import { msgErro } from "./util";

/** Setores da empresa (chips). So o escritorio edita. */
export function Setores() {
  const { empresa, ehEscritorio } = useEquipe();
  const router = useRouter();
  const avisar = useToast();
  const [texto, setTexto] = useState(empresa.setores.join(", "));
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function salvar() {
    setSalvando(true);
    setErro("");
    try {
      const setores = texto
        .split(/[,\n]/)
        .map((s) => s.trim())
        .filter(Boolean);
      await api("/api/empresa", { method: "PATCH", body: { setores } });
      avisar("Setores salvos.");
      router.refresh();
    } catch (e) {
      setErro(msgErro(e));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      {empresa.setores.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {empresa.setores.map((s) => (
            <span key={s} className="tag">
              {s}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-mu">Nenhum setor cadastrado.</p>
      )}
      {ehEscritorio && (
        <div className="mt-4">
          <label htmlFor="setores" className="rotulo">
            Setores (separados por vírgula)
          </label>
          <input
            id="setores"
            className="campo"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            disabled={salvando}
          />
          {erro && <p className="erro">{erro}</p>}
          <button type="button" className="btn mt-2" onClick={salvar} disabled={salvando}>
            {salvando ? "Salvando…" : "Salvar setores"}
          </button>
        </div>
      )}
    </>
  );
}
