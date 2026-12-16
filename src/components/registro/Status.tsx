import { fD, fT } from "@/lib/formato";
import type { Status } from "@/lib/registro-tipos";

/** Etiqueta da situacao: Saiu / Liberado p/ saida / Aguardando liberacao (ou No patio). */
export function StatusTag({ status, exigeLiberacao }: { status: Status; exigeLiberacao: boolean }) {
  if (status === "SAIU") return <span className="tag tag-k">Saiu</span>;
  if (status === "LIBERADO") return <span className="tag tag-k">Liberado p/ saída</span>;
  if (status === "CARRETA_LIBERADA") return <span className="tag tag-k">Carreta liberada p/ retirada</span>;
  if (status === "CARRETA") return <span className="tag tag-p">{exigeLiberacao ? "Carreta aguardando liberação" : "Carreta guardada"}</span>;
  return <span className="tag tag-p">{exigeLiberacao ? "Aguardando liberação" : "No pátio"}</span>;
}

export function TagExemplo() {
  return <span className="tag">exemplo</span>;
}

/** Carimbo digital da liberacao: LIBERADO + quem e quando, ou AGUARDANDO. */
export function Carimbo({ libPor, libEm, saiu }: { libPor: string | null; libEm: string | null; saiu?: boolean }) {
  if (libEm) {
    return (
      <span className="inline-grid -rotate-[4deg] gap-[2px] rounded-lg border-[3px] border-double border-okt px-3 py-[6px] text-center font-semi text-xl font-bold leading-none tracking-[.06em] text-okt">
        LIBERADO
        <small className="font-sans text-xs font-semibold leading-tight tracking-normal">
          {libPor} · {fD(libEm)} {fT(libEm)}
        </small>
      </span>
    );
  }
  if (saiu) return null;
  return (
    <span className="inline-grid -rotate-[4deg] gap-[2px] rounded-lg border-[3px] border-double border-ort px-3 py-[6px] text-center font-semi text-xl font-bold leading-none tracking-[.06em] text-ort">
      AGUARDANDO
      <small className="font-sans text-xs font-semibold leading-tight tracking-normal">liberação do escritório</small>
    </span>
  );
}
