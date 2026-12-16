"use client";

import { Placa } from "@/components/Placa";
import { StatusTag, TagExemplo } from "@/components/registro/Status";
import { fD, fDur, fT } from "@/lib/formato";
import { dentro, guardada, type RegistroDTO } from "@/lib/registro-tipos";

/** Uma linha do historico. Toda a linha abre o detalhe. */
export function LinhaHistorico({ r, exige, onAbrir }: { r: RegistroDTO; exige: boolean; onAbrir: () => void }) {
  const e = new Date(r.entrada);
  const s = r.saida ? new Date(r.saida) : null;
  const ret = r.retiradaEm ? new Date(r.retiradaEm) : null;
  // Quando so o cavalo saiu, a linha diz isso, e depois diz quando a carreta foi retirada.
  const tempo = !s
    ? "no pátio"
    : guardada(r)
      ? `cavalo ${fT(s)} · carreta segue no pátio`
      : ret
        ? `cavalo ${fT(s)} · carreta ${fD(ret)} ${fT(ret)}`
        : `${fT(s)} · ${fDur(s.getTime() - e.getTime())}`;

  return (
    <button
      type="button"
      onClick={onAbrir}
      className="flex min-h-[64px] w-full items-center gap-3 border-b border-ln bg-transparent py-2 text-left"
    >
      <Placa placa={r.placa} tamanho="s" />
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          <b className="min-w-0 truncate font-semibold">{r.motorista}</b>
          {r.exemplo && <TagExemplo />}
        </div>
        <div className="truncate text-sm text-mu">
          {fD(e)} · {fT(e)} → {tempo}
        </div>
        <div className="truncate text-sm text-mu">
          {[r.transportadora, r.fornecedor].filter(Boolean).join(" · ") || "—"}
        </div>
      </div>
      {dentro(r) && <div className="flex-none"><StatusTag status={r.status} exigeLiberacao={exige} /></div>}
    </button>
  );
}
