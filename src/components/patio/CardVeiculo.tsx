"use client";

import { Placa } from "@/components/Placa";
import { StatusTag, TagExemplo } from "@/components/registro/Status";
import { fD, fDur, fT, mesmoDia } from "@/lib/formato";
import { NOME_OPERACAO, podeSair, type RegistroDTO } from "@/lib/registro-tipos";

/** Cartao de um veiculo no patio, com as acoes que a funcao permite. */
export function CardVeiculo({
  r,
  agora,
  exige,
  ehEscritorio,
  onDetalhes,
  onLiberar,
  onSaida,
}: {
  r: RegistroDTO;
  agora: number;
  exige: boolean;
  ehEscritorio: boolean;
  onDetalhes: () => void;
  onLiberar: () => void;
  onSaida: () => void;
}) {
  const liberado = r.status === "LIBERADO";
  const saidaOk = podeSair(r, exige);
  const entrada = new Date(r.entrada);
  const local = [r.operacao && NOME_OPERACAO[r.operacao], r.doca && `Doca ${r.doca}`, r.setor].filter(Boolean).join(" · ");

  return (
    <article
      className="flex flex-col gap-[10px] rounded-2xl border-[1.5px] bg-pn p-[14px]"
      style={{ borderColor: liberado ? "color-mix(in srgb, var(--okt) 55%, var(--ln))" : "var(--ln)" }}
    >
      <div className="flex items-start justify-between gap-3">
        <Placa placa={r.placa} tamanho="s" />
        <div className="text-right leading-tight">
          <div className="font-semi text-[26px] font-bold text-ort">{fDur(agora - entrada.getTime())}</div>
          <div className="text-sm text-mu">
            desde {fT(entrada)}
            {!mesmoDia(entrada, agora) && ` de ${fD(entrada)}`}
          </div>
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-2 font-semibold">
          <span className="min-w-0 break-words">{r.motorista}</span>
          {r.exemplo && <TagExemplo />}
        </div>
        {local && <div className="text-sm text-mu">{local}</div>}
        <div className="truncate text-sm text-mu">{r.fornecedor || r.transportadora || "—"}</div>
      </div>

      <div>
        {liberado ? (
          <span className="tag tag-k">
            Liberado por {r.libPor ?? "—"}
            {r.libEm && ` às ${fT(r.libEm)}`}
          </span>
        ) : (
          <StatusTag status={r.status} exigeLiberacao={exige} />
        )}
      </div>

      <div className="mt-auto flex flex-wrap gap-2">
        <button type="button" className="btn btn-g flex-1" onClick={onDetalhes}>
          Detalhes
        </button>
        {saidaOk ? (
          <button type="button" className="btn btn-o flex-1" onClick={onSaida}>
            Registrar saída
          </button>
        ) : ehEscritorio ? (
          <button type="button" className="btn btn-k flex-1" onClick={onLiberar}>
            Liberar saída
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
