import { Placa } from "@/components/Placa";
import { Carimbo, StatusTag, TagExemplo } from "@/components/registro/Status";
import { fDY, fDur, fT } from "@/lib/formato";
import { NOME_OPERACAO, placasGuardadas, type ComprovanteMotorista } from "@/lib/registro-tipos";

/**
 * O comprovante em forma de bilhete (como no artefato): placa, entrada x saida
 * em numero grande, permanencia, carimbo e dados da operacao. Serve para a
 * equipe (detalhe) e para o motorista.
 */
export function Comprovante({ r, empresa, exigeLiberacao }: { r: ComprovanteMotorista; empresa: string; exigeLiberacao: boolean }) {
  const mostraCarimbo = !!r.libEm || ((r.status === "PATIO" || r.status === "LIBERADO") && exigeLiberacao);
  const guardadas = placasGuardadas(r);
  const dados = [
    ["Motorista", r.motorista],
    ["Transportadora", r.transportadora],
    ["Fornecedor / cliente", r.fornecedor],
    ["Setor", r.setor],
    ["Doca", r.doca],
    ["Nota fiscal", r.nf],
  ].filter((x): x is [string, string] => !!x[1]);

  return (
    <div className="relative overflow-hidden rounded-[18px] border-[1.5px] border-ln bg-bg">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <Placa placa={r.placa} />
        <div className="grid justify-items-end gap-1 text-right">
          <StatusTag status={r.status} exigeLiberacao={exigeLiberacao} />
          {r.exemplo && <TagExemplo />}
          <span className="text-sm text-mu">{[empresa, NOME_OPERACAO[r.operacao]].filter(Boolean).join(" · ")}</span>
        </div>
      </div>

      <div className="relative grid grid-cols-2 border-t-2 border-dashed border-ln before:absolute before:-left-[11px] before:-top-[11px] before:h-5 before:w-5 before:rounded-full before:border-[1.5px] before:border-ln before:bg-pn after:absolute after:-right-[11px] after:-top-[11px] after:h-5 after:w-5 after:rounded-full after:border-[1.5px] after:border-ln after:bg-pn">
        <div className="px-4 py-[14px]">
          <small className="block text-[13px] font-semibold text-mu">Entrada · {fDY(r.entrada)}</small>
          <strong className="whitespace-nowrap font-semi text-[clamp(32px,10vw,44px)] font-bold leading-[1.05]">{fT(r.entrada)}</strong>
        </div>
        <div className="border-l border-ln px-4 py-[14px]">
          <small className="block text-[13px] font-semibold text-mu">
            {guardadas.length ? "Saída do cavalo" : "Saída"}
            {r.saida ? ` · ${fDY(r.saida)}` : ""}
          </small>
          <strong className="whitespace-nowrap font-semi text-[clamp(32px,10vw,44px)] font-bold leading-[1.05]">{r.saida ? fT(r.saida) : "—"}</strong>
        </div>
      </div>

      <div className="px-4 pb-[14px] text-[15px]">
        {r.saida ? (
          <>Permanência{guardadas.length ? " do cavalo" : ""}: <b>{fDur(+new Date(r.saida) - +new Date(r.entrada))}</b></>
        ) : (
          <>No pátio há <b>{fDur(Date.now() - +new Date(r.entrada))}</b></>
        )}
      </div>

      {guardadas.length > 0 && (
        <div className="mx-4 mb-[14px] rounded-xl bg-orb px-3 py-2 text-[15px] text-ort">
          {r.retiradaEm ? (
            <>
              {guardadas.length > 1 ? "Carretas" : "Carreta"} <b>{guardadas.join(" e ")}</b> {guardadas.length > 1 ? "ficaram" : "ficou"} no pátio e{" "}
              {guardadas.length > 1 ? "saíram" : "saiu"} em <b>{fDY(r.retiradaEm)} às {fT(r.retiradaEm)}</b>
              {r.retiradaCavalo && <> com o cavalo <b>{r.retiradaCavalo}</b></>}.
            </>
          ) : (
            <>
              Só o cavalo saiu. {guardadas.length > 1 ? "Carretas" : "Carreta"} <b>{guardadas.join(" e ")}</b>{" "}
              {guardadas.length > 1 ? "seguem guardadas" : "segue guardada"} no pátio
              {r.saida && <> há <b>{fDur(Date.now() - +new Date(r.saida))}</b></>}.
            </>
          )}
        </div>
      )}

      {mostraCarimbo && (
        <div className="flex flex-wrap items-center gap-[14px] border-t border-ln px-4 py-[14px]">
          <Carimbo libPor={r.libPor} libEm={r.libEm} saiu={r.status === "SAIU"} />
          {r.libObs && <span className="text-sm text-mu">{r.libObs}</span>}
        </div>
      )}

      {dados.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,140px),1fr))] gap-x-4 gap-y-[10px] border-t border-ln bg-pn px-4 py-[14px]">
          {dados.map(([k, v]) => (
            <div key={k}>
              <small className="block text-[13px] font-semibold text-mu">{k}</small>
              <span className="break-words font-semibold">{v}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
