import { useState } from "react";
import { Placa } from "@/components/Placa";
import { placaMask, placaValida } from "@/lib/placa";
import type { PlacaSugerida } from "@/lib/placa-conhecida";
import { ListaSugestoes, useSugestoes } from "./Sugestoes";
import type { AgregadoDTO } from "@/lib/agregado";
import type { Form } from "./tipos";
import { Campo, Grade, Secao, ligar } from "./Campos";
import type { SetCampo } from "./Campos";

export function SecaoVeiculo({
  form,
  set,
  agregado,
  novo,
}: {
  form: Form;
  set: SetCampo;
  agregado: AgregadoDTO | null;
  novo: boolean; // cadastro novo: o cursor ja comeca na placa
}) {
  const placaProps = { autoComplete: "off", autoCapitalize: "characters", spellCheck: false } as const;
  // Placas ja vistas que comecam com o que foi digitado (some com a placa completa)
  const [aberta, setAberta] = useState(false);
  const url = novo && aberta && form.placa && !placaValida(form.placa) ? `/api/registros/sugestoes?placa=${form.placa}` : null;
  const placas = useSugestoes<PlacaSugerida>(url);
  return (
    <Secao titulo="Veículo">
      <div className="flex items-end gap-3">
        <Campo rotulo="Placa do cavalo / veículo" obrigatorio className="min-w-0 flex-auto">
          <div className="relative">
            <input
              {...placaProps}
              {...ligar(form, set, "placa")}
              className="campo font-cond text-[20px] tracking-[.08em]"
              placeholder="ABC1D23"
              autoFocus={novo}
              onFocus={() => setAberta(true)}
              onBlur={() => setAberta(false)}
              onChange={(e) => {
                set("placa", placaMask(e.target.value));
                setAberta(true);
              }}
            />
            {url && (
              <ListaSugestoes
                itens={placas}
                chave={(p) => p.placa}
                onEscolher={(p) => {
                  set("placa", p.placa);
                  setAberta(false);
                }}
              >
                {(p) => (
                  <>
                    <b className="font-cond text-[19px] tracking-[.08em]">{p.placa}</b>
                    <span className="text-sm text-mu">
                      {p.motorista && <> · {p.motorista}</>}
                      {p.agregado && <> · Agregado</>}
                    </span>
                  </>
                )}
              </ListaSugestoes>
            )}
          </div>
        </Campo>
        <Placa placa={form.placa} tamanho="s" />
      </div>

      {agregado &&
        (agregado.ativo ? (
          <div className="rounded-[12px] bg-okb p-3 text-okt" role="status">
            <b className="block text-[17px]">✓ Agregado autorizado</b>
            <span className="text-sm">
              {agregado.motorista} · cadastro do escritório.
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
