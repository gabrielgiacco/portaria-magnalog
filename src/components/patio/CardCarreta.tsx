"use client";

import { Placa } from "@/components/Placa";
import { StatusTag, TagExemplo } from "@/components/registro/Status";
import { fD, fDur, fT, mesmoDia } from "@/lib/formato";
import { placasGuardadas, podeRetirar, type RegistroDTO } from "@/lib/registro-tipos";

/** Carreta que ficou guardada no patio depois que o cavalo saiu. */
export function CardCarreta({
  r,
  agora,
  exige,
  empresa,
  ehEscritorio,
  onDetalhes,
  onLiberar,
  onRetirada,
}: {
  r: RegistroDTO;
  agora: number;
  exige: boolean;
  /** So quando o usuario atende mais de uma empresa */
  empresa?: string;
  ehEscritorio: boolean;
  onDetalhes: () => void;
  onLiberar: () => void;
  onRetirada: () => void;
}) {
  const saida = new Date(r.saida!);
  const liberada = r.status === "CARRETA_LIBERADA";

  return (
    <article
      className="flex flex-col gap-[10px] rounded-2xl border-[1.5px] border-dashed bg-pn p-[14px]"
      style={{ borderColor: liberada ? "color-mix(in srgb, var(--okt) 55%, var(--ln))" : "var(--orb)" }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {placasGuardadas(r).map((p) => (
            <Placa key={p} placa={p} tamanho="s" />
          ))}
        </div>
        <div className="text-right leading-tight">
          <div className="font-semi text-[26px] font-bold text-ort">{fDur(agora - saida.getTime())}</div>
          <div className="text-sm text-mu">
            guardada desde {fT(saida)}
            {!mesmoDia(saida, agora) && ` de ${fD(saida)}`}
          </div>
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-2 font-semibold">
          <span>Só o cavalo {r.placa} saiu</span>
          {r.exemplo && <TagExemplo />}
        </div>
        <div className="text-sm text-mu">Trouxe: {r.motorista}</div>
        <div className="truncate text-sm text-mu">{r.fornecedor || r.transportadora || "—"}</div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {liberada ? (
          <span className="tag tag-k">
            Retirada liberada por {r.libRetPor ?? "—"}
            {r.libRetEm && ` às ${fT(r.libRetEm)}`}
          </span>
        ) : (
          <StatusTag status={r.status} exigeLiberacao={exige} />
        )}
        {empresa && <span className="tag border border-ln bg-white text-ink">{empresa}</span>}
      </div>

      <div className="mt-auto flex flex-wrap gap-2">
        <button type="button" className="btn btn-g flex-1" onClick={onDetalhes}>
          Detalhes
        </button>
        {podeRetirar(r, exige) ? (
          <button type="button" className="btn btn-o flex-1" onClick={onRetirada}>
            Registrar retirada
          </button>
        ) : ehEscritorio ? (
          <button type="button" className="btn btn-k flex-1" onClick={onLiberar}>
            Liberar retirada
          </button>
        ) : (
          <button type="button" className="btn btn-o flex-1" disabled>
            Aguardando liberação
          </button>
        )}
      </div>
    </article>
  );
}
