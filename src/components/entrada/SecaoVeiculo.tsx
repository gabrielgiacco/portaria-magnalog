import { Placa } from "@/components/Placa";
import { placaMask } from "@/lib/placa";
import { fD } from "@/lib/formato";
import type { AgregadoDTO } from "@/lib/agregado";
import type { Form, UltimoRegistro } from "./tipos";
import { Campo, Grade, Secao, ligar } from "./Campos";
import type { SetCampo } from "./Campos";

export function SecaoVeiculo({
  form,
  set,
  sugestao,
  agregado,
  onPreencher,
}: {
  form: Form;
  set: SetCampo;
  sugestao: UltimoRegistro | null;
  agregado: AgregadoDTO | null;
  onPreencher: () => void;
}) {
  const placaProps = { autoComplete: "off", autoCapitalize: "characters", spellCheck: false } as const;
  return (
    <Secao titulo="Veículo">
      <div className="flex items-end gap-3">
        <Campo rotulo="Placa do cavalo / veículo" obrigatorio className="min-w-0 flex-auto">
          <input
            {...placaProps}
            {...ligar(form, set, "placa")}
            className="campo font-cond text-[20px] tracking-[.08em]"
            placeholder="ABC1D23"
            onChange={(e) => set("placa", placaMask(e.target.value))}
          />
        </Campo>
        <Placa placa={form.placa} tamanho="s" />
      </div>

      {agregado &&
        (agregado.ativo ? (
          <div className="rounded-[12px] bg-okb p-3 text-okt" role="status">
            <b className="block text-[17px]">✓ Agregado autorizado</b>
            <span className="text-sm">
              {agregado.motorista} · dados do motorista preenchidos, só confira.
            </span>
          </div>
        ) : (
          <div className="rounded-[12px] border border-rd p-3 text-rd" role="alert">
            <b className="block text-[17px]">Agregado bloqueado pelo escritório</b>
            <span className="text-sm">
              {agregado.motorista}. Confirme com o escritório antes de deixar entrar.
            </span>
          </div>
        ))}

      {sugestao && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-orb p-3">
          <p className="text-sm">
            Essa placa entrou em <b>{fD(sugestao.entrada)}</b> com <b>{sugestao.motorista}</b>
            {sugestao.transportadora && <> · {sugestao.transportadora}</>}.
          </p>
          <button type="button" className="btn btn-g min-h-[44px]" onClick={onPreencher}>
            Preencher
          </button>
        </div>
      )}

      <Grade>
        <Campo rotulo="Placa da carreta">
          <input
            {...placaProps}
            {...ligar(form, set, "carreta")}
            className="campo font-cond tracking-[.08em]"
            onChange={(e) => set("carreta", placaMask(e.target.value))}
          />
        </Campo>
        <Campo rotulo="Placa da 2ª carreta (bitrem)">
          <input
            {...placaProps}
            {...ligar(form, set, "bitrem")}
            className="campo font-cond tracking-[.08em]"
            onChange={(e) => set("bitrem", placaMask(e.target.value))}
          />
        </Campo>
      </Grade>
    </Secao>
  );
}
