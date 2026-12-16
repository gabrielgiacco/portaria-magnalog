"use client";

import { useState } from "react";
import { Placa } from "@/components/Placa";
import { Carimbo } from "@/components/registro/Status";
import { api } from "@/lib/api";
import { fD, fDur, fT } from "@/lib/formato";
import type { RegistroDTO } from "@/lib/registro-tipos";

type Props = { r: RegistroDTO; onFeito: (r: RegistroDTO | null, aviso: string) => void };

function Cabeca({ r, linha }: { r: RegistroDTO; linha: string }) {
  return (
    <div className="my-4 flex flex-wrap items-end gap-[14px]">
      <Placa placa={r.placa} />
      <div>
        <b>{r.motorista}</b>
        <div className="text-sm text-mu">{linha}</div>
      </div>
    </div>
  );
}

/** Carimbo digital do escritorio. */
export function LiberarForm({ r, onFeito }: Props) {
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEnviando(true);
    try {
      const n = await api<RegistroDTO>(`/api/registros/${r.id}/liberar`, { body: { obs: new FormData(e.currentTarget).get("obs") } });
      onFeito(n, `Saída liberada às ${fT(n.libEm!)}. A portaria já vê no pátio.`);
    } catch (x) {
      setErro((x as Error).message);
      setEnviando(false);
    }
  }
  return (
    <>
      <h2 className="text-[26px]">Liberar saída</h2>
      <Cabeca r={r} linha={`No pátio desde ${fT(r.entrada)} (${fDur(Date.now() - +new Date(r.entrada))})${r.doca ? ` · Doca ${r.doca}` : ""}${r.nf ? ` · NF ${r.nf}` : ""}`} />
      <form onSubmit={enviar} className="grid gap-3">
        <label>
          <span className="rotulo">Observação da liberação</span>
          <input name="obs" className="campo" placeholder="Ex.: descarga conferida, canhoto assinado" />
          <small className="mt-1 block text-[13px] text-mu">Fica no carimbo digital, com seu nome e o horário.</small>
        </label>
        <button className="btn btn-k w-full" disabled={enviando}>{enviando ? "Aguarde…" : "Liberar saída agora"}</button>
        <p className="erro" role="alert">{erro}</p>
      </form>
    </>
  );
}

/** Portaria confirma a saida (lacres, observacao, horario opcional). */
export function SaidaForm({ r, onFeito }: Props) {
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const sai = String(f.get("sai") || "");
    setEnviando(true);
    try {
      const n = await api<RegistroDTO>(`/api/registros/${r.id}/saida`, {
        body: { lacresSai: f.get("lacresSai"), obsSai: f.get("obsSai"), saida: sai ? new Date(sai).toISOString() : "" },
      });
      onFeito(n, `Saída registrada às ${fT(n.saida!)}.`);
    } catch (x) {
      setErro((x as Error).message);
      setEnviando(false);
    }
  }
  return (
    <>
      <h2 className="text-[26px]">Registrar saída</h2>
      <Cabeca r={r} linha={`Entrou ${fD(r.entrada)} às ${fT(r.entrada)}`} />
      {r.libEm && <p className="mb-4"><Carimbo libPor={r.libPor} libEm={r.libEm} /></p>}
      <form onSubmit={enviar} className="grid gap-3">
        <label><span className="rotulo">Nº dos lacres na saída</span><input name="lacresSai" className="campo" /></label>
        <label><span className="rotulo">Observação</span><input name="obsSai" className="campo" /></label>
        <label>
          <span className="rotulo">Horário de saída</span>
          <input type="datetime-local" name="sai" className="campo" />
          <small className="mt-1 block text-[13px] text-mu">Em branco = agora.</small>
        </label>
        <button className="btn btn-o w-full" disabled={enviando}>{enviando ? "Aguarde…" : "Confirmar saída"}</button>
        <p className="erro" role="alert">{erro}</p>
      </form>
    </>
  );
}

/** Confirmacao de exclusao (so escritorio). */
export function ExcluirConfirma({ r, onFeito, onCancelar }: Props & { onCancelar: () => void }) {
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  async function excluir() {
    setEnviando(true);
    try {
      await api(`/api/registros/${r.id}`, { method: "DELETE" });
      onFeito(null, "Registro excluído.");
    } catch (x) {
      setErro((x as Error).message);
      setEnviando(false);
    }
  }
  return (
    <>
      <h2 className="text-[26px]">Excluir registro?</h2>
      <div className="my-4"><Placa placa={r.placa} /></div>
      <p className="text-mu">{r.motorista} · entrada {fD(r.entrada)} {fT(r.entrada)}. Não dá para desfazer.</p>
      <div className="mt-4 flex flex-wrap gap-[10px]">
        <button className="btn btn-r flex-[1_1_150px]" onClick={excluir} disabled={enviando}>{enviando ? "Aguarde…" : "Excluir"}</button>
        <button className="btn btn-g flex-[1_1_150px]" onClick={onCancelar}>Cancelar</button>
      </div>
      <p className="erro" role="alert">{erro}</p>
    </>
  );
}
