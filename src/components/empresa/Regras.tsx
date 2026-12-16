"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useEquipe } from "@/components/EquipeProvider";
import { useToast } from "@/components/ui/Toast";
import { msgErro } from "./util";

/** Regras para o motorista: todos leem, so o escritorio edita. */
export function Regras() {
  const { empresa, ehEscritorio } = useEquipe();
  const router = useRouter();
  const avisar = useToast();
  const [texto, setTexto] = useState(empresa.regras.join("\n"));
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function salvar() {
    setSalvando(true);
    setErro("");
    try {
      const regras = texto
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      await api("/api/empresa", { method: "PATCH", body: { regras } });
      avisar("Regras salvas.");
      router.refresh();
    } catch (e) {
      setErro(msgErro(e));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <p className="text-mu">
        Aparecem no comprovante do motorista, que confirma pelo celular que leu — no lugar da assinatura no verso da
        ficha.
      </p>
      {empresa.regras.length > 0 ? (
        <ol className="mt-3 list-decimal space-y-2 pl-6">
          {empresa.regras.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ol>
      ) : (
        <div className="mt-3 rounded-2xl border-[1.5px] border-dashed border-ln px-4 py-7 text-center text-mu">
          Nenhuma regra cadastrada.
        </div>
      )}
      <p className="mt-2 text-sm text-mu">
        Regras transcritas da ficha BPCP-FO-006 da AGV. Trechos cortados na foto foram completados — conferir com a ficha
        original.
      </p>
      {ehEscritorio && (
        <div className="mt-4">
          <label htmlFor="regras" className="rotulo">
            Editar regras (uma por linha)
          </label>
          <textarea
            id="regras"
            className="campo"
            rows={8}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            disabled={salvando}
          />
          {erro && <p className="erro">{erro}</p>}
          <button type="button" className="btn mt-2" onClick={salvar} disabled={salvando}>
            {salvando ? "Salvando…" : "Salvar regras"}
          </button>
        </div>
      )}
    </>
  );
}
