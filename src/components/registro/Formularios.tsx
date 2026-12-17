"use client";

import { useState } from "react";
import { Placa } from "@/components/Placa";
import { FotosRegistro } from "@/components/fotos/FotosRegistro";
import { Carimbo } from "@/components/registro/Status";
import { api } from "@/lib/api";
import { fD, fDur, fT } from "@/lib/formato";
import { guardada, placasGuardadas, type RegistroDTO } from "@/lib/registro-tipos";

export type Props ={ r: RegistroDTO; onFeito: (r: RegistroDTO | null, aviso: string) => void };

export function Cabeca({ r, linha }: { r: RegistroDTO; linha: string }) {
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

/** Carimbo digital do escritorio: saida do caminhao ou retirada da carreta guardada. */
export function LiberarForm({ r, onFeito }: Props) {
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const carreta = guardada(r);
  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEnviando(true);
    try {
      const n = await api<RegistroDTO>(`/api/registros/${r.id}/liberar`, { body: { obs: new FormData(e.currentTarget).get("obs") } });
      const hora = fT((carreta ? n.libRetEm : n.libEm)!);
      onFeito(n, carreta ? `Retirada da carreta liberada às ${hora}.` : `Saída liberada às ${hora}. A portaria já vê no pátio.`);
    } catch (x) {
      setErro((x as Error).message);
      setEnviando(false);
    }
  }
  const linha = carreta
    ? `Carreta ${placasGuardadas(r).join(" e ")} guardada desde ${fD(r.saida!)} ${fT(r.saida!)}`
    : `No pátio desde ${fT(r.entrada)} (${fDur(Date.now() - +new Date(r.entrada))})${r.doca ? ` · Doca ${r.doca}` : ""}${r.nf ? ` · NF ${r.nf}` : ""}`;
  return (
    <>
      <h2 className="text-[26px]">{carreta ? "Liberar retirada da carreta" : "Liberar saída"}</h2>
      <Cabeca r={r} linha={linha} />
      <form onSubmit={enviar} className="grid gap-3">
        <label>
          <span className="rotulo">Observação da liberação</span>
          <input name="obs" className="campo" placeholder="Ex.: descarga conferida, canhoto assinado" />
          <small className="mt-1 block text-[13px] text-mu">Fica no carimbo digital, com seu nome e o horário.</small>
        </label>
        <button className="btn btn-k w-full" disabled={enviando}>{enviando ? "Aguarde…" : carreta ? "Liberar retirada agora" : "Liberar saída agora"}</button>
        <p className="erro" role="alert">{erro}</p>
      </form>
    </>
  );
}

/**
 * Portaria confirma a saida (lacres, observacao, fotos opcionais). O horario
 * e o da confirmacao. Com
 * carreta ou bitrem, marca o que saiu: desmarcar a carreta = ela fica
 * guardada no patio e a retirada vem depois.
 */
export function SaidaForm({ r, onFeito }: Props) {
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [saiCarreta, setSaiCarreta] = useState(true);
  const [saiBitrem, setSaiBitrem] = useState(true);
  const [fotosEnviando, setFotosEnviando] = useState(0);
  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const ficaram = [r.carreta && !saiCarreta && "carreta", r.bitrem && !saiBitrem && "bitrem"].filter(Boolean);
    setEnviando(true);
    try {
      const n = await api<RegistroDTO>(`/api/registros/${r.id}/saida`, {
        body: { lacresSai: f.get("lacresSai"), obsSai: f.get("obsSai"), ficaram },
      });
      onFeito(
        n,
        ficaram.length
          ? `Cavalo saiu às ${fT(n.saida!)}. ${placasGuardadas(n).join(" e ")} ficou guardada no pátio.`
          : `Saída registrada às ${fT(n.saida!)}.`,
      );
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
        {(r.carreta || r.bitrem) && (
          <fieldset className="grid gap-1 rounded-xl border border-ln p-3">
            <legend className="rotulo px-1">O que está saindo</legend>
            <label className="flex min-h-[44px] items-center gap-3 font-semibold">
              <input type="checkbox" checked disabled className="h-6 w-6 accent-bl" /> Cavalo {r.placa}
            </label>
            {r.carreta && (
              <label className="flex min-h-[44px] items-center gap-3 font-semibold">
                <input type="checkbox" checked={saiCarreta} onChange={(e) => setSaiCarreta(e.target.checked)} className="h-6 w-6 accent-bl" />
                Carreta {r.carreta}
              </label>
            )}
            {r.bitrem && (
              <label className="flex min-h-[44px] items-center gap-3 font-semibold">
                <input type="checkbox" checked={saiBitrem} onChange={(e) => setSaiBitrem(e.target.checked)} className="h-6 w-6 accent-bl" />
                2ª carreta {r.bitrem}
              </label>
            )}
            <small className="text-[13px] text-mu">Desmarque a carreta que vai ficar guardada no pátio. A retirada dela é registrada depois, com nova liberação.</small>
          </fieldset>
        )}
        <label><span className="rotulo">Nº dos lacres na saída</span><input name="lacresSai" className="campo" /></label>
        <label><span className="rotulo">Observação</span><input name="obsSai" className="campo" /></label>
        <FotosRegistro registroId={r.id} naSaida onEnviando={setFotosEnviando} />
        <button className="btn btn-o w-full" disabled={enviando || fotosEnviando > 0}>
          {enviando ? "Aguarde…" : fotosEnviando > 0 ? "Enviando fotos…" : "Confirmar saída"}
        </button>
        <small className="-mt-1 text-center text-[13px] text-mu">A saída fica com o dia e a hora em que você confirmar.</small>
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
