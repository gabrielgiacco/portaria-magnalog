"use client";

import { useState } from "react";
import { Placa } from "@/components/Placa";
import { api } from "@/lib/api";
import { fD, fDur, fT } from "@/lib/formato";
import { placaMask, placaValida } from "@/lib/placa";
import { placasGuardadas, type RegistroDTO } from "@/lib/registro-tipos";
import type { Props } from "@/components/registro/Formularios";

/**
 * Retirada da carreta que ficou guardada: placa do cavalo que veio buscar e o
 * motorista (pode ser outro caminhao e outra pessoa).
 */
export function RetiradaForm({ r, onFeito }: Props) {
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [cavalo, setCavalo] = useState("");
  const placas = placasGuardadas(r);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const motorista = String(f.get("motorista") || "").trim();
    if (!placaValida(cavalo)) return setErro("Informe a placa do cavalo que veio buscar (7 caracteres).");
    if (motorista.length < 3) return setErro("Informe o nome do motorista que veio buscar.");
    const sai = String(f.get("sai") || "");
    setErro("");
    setEnviando(true);
    try {
      const n = await api<RegistroDTO>(`/api/registros/${r.id}/retirada`, {
        body: { cavalo, motorista, lacres: f.get("lacres"), obs: f.get("obs"), saida: sai ? new Date(sai).toISOString() : "" },
      });
      onFeito(n, `Carreta retirada às ${fT(n.retiradaEm!)} pelo cavalo ${n.retiradaCavalo}.`);
    } catch (x) {
      setErro((x as Error).message);
      setEnviando(false);
    }
  }

  return (
    <>
      <h2 className="text-[26px]">Retirada da carreta</h2>
      <div className="my-4 flex flex-wrap items-end gap-3">
        {placas.map((p) => (
          <Placa key={p} placa={p} />
        ))}
      </div>
      <p className="text-sm text-mu">
        Entrou com o cavalo {r.placa} ({r.motorista}) em {fD(r.entrada)}. Guardada no pátio desde {fD(r.saida!)} {fT(r.saida!)} (
        {fDur(Date.now() - +new Date(r.saida!))}).
      </p>
      <form onSubmit={enviar} className="mt-4 grid gap-3" noValidate>
        <div className="flex flex-wrap items-end gap-[14px]">
          <label className="flex-[1_1_200px]">
            <span className="rotulo">Placa do cavalo que veio buscar <em className="not-italic text-ort">*</em></span>
            <input
              className="campo"
              value={cavalo}
              onChange={(e) => setCavalo(placaMask(e.target.value))}
              autoCapitalize="characters"
              autoComplete="off"
              placeholder="ABC1D23"
            />
          </label>
          <Placa placa={cavalo} />
        </div>
        <label>
          <span className="rotulo">Motorista <em className="not-italic text-ort">*</em></span>
          <input name="motorista" className="campo" autoComplete="off" />
        </label>
        <label><span className="rotulo">Nº dos lacres</span><input name="lacres" className="campo" /></label>
        <label><span className="rotulo">Observação</span><input name="obs" className="campo" /></label>
        <label>
          <span className="rotulo">Horário da retirada</span>
          <input type="datetime-local" name="sai" className="campo" />
          <small className="mt-1 block text-[13px] text-mu">Em branco = agora.</small>
        </label>
        <button className="btn btn-o w-full" disabled={enviando}>{enviando ? "Aguarde…" : "Confirmar retirada"}</button>
        <p className="erro" role="alert">{erro}</p>
      </form>
    </>
  );
}
