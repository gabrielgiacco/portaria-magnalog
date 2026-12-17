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
  empresa,
  ehEscritorio,
  onDetalhes,
  onLiberar,
  onSaida,
}: {
  r: RegistroDTO;
  agora: number;
  exige: boolean;
  /** So quando o usuario atende mais de uma empresa */
  empresa?: string;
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
      className="flex flex-col gap-2 rounded-2xl border-[1.5px] bg-pn p-[10px]"
      style={{ borderColor: liberado ? "color-mix(in srgb, var(--okt) 55%, var(--ln))" : "var(--ln)" }}
    >
      <div className="flex items-center gap-[10px]">
        <Placa placa={r.placa} tamanho="s" />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate font-semibold">{r.motorista}</div>
          <div className="truncate text-[13px] text-mu">{[local, r.fornecedor || r.transportadora].filter(Boolean).join(" · ") || "—"}</div>
        </div>
        <div className="flex-none text-right leading-tight">
          <div className="font-semi text-[20px] font-bold text-ort">{fDur(agora - entrada.getTime())}</div>
          <div className="text-[12px] text-mu">
            desde {fT(entrada)}
            {!mesmoDia(entrada, agora) && ` de ${fD(entrada)}`}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {liberado ? (
          <span className="tag tag-k">
            Liberado por {r.libPor ?? "—"}
            {r.libEm && ` às ${fT(r.libEm)}`}
          </span>
        ) : (
          <StatusTag status={r.status} exigeLiberacao={exige} />
        )}
        {empresa && <span className="tag border border-ln bg-white text-ink">{empresa}</span>}
        {r.exemplo && <TagExemplo />}
        <span className="ml-auto truncate text-[12px] text-mu">Entrada por {r.regPor}</span>
      </div>

      <div className="mt-auto flex flex-wrap gap-2">
        <button type="button" className="btn btn-g min-h-[42px] flex-1 py-1" onClick={onDetalhes}>
          Detalhes
        </button>
        {saidaOk ? (
          <button type="button" className="btn btn-o min-h-[42px] flex-1 py-1" onClick={onSaida}>
            Registrar saída
          </button>
        ) : ehEscritorio ? (
          <button type="button" className="btn btn-k min-h-[42px] flex-1 py-1" onClick={onLiberar}>
            Liberar saída
          </button>
        ) : (
          <button type="button" className="btn btn-o min-h-[42px] flex-1 py-1" disabled>
            Aguardando liberação
          </button>
        )}
      </div>
    </article>
  );
}
