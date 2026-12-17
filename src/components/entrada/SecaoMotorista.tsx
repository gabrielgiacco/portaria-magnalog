import { useState } from "react";
import { cpfF, cpfMask } from "@/lib/cpf";
import { fD } from "@/lib/formato";
import type { MotoristaConhecido } from "@/lib/placa-conhecida";
import type { Form } from "./tipos";
import { EscolhaMotorista } from "./EscolhaMotorista";
import { ListaSugestoes, useSugestoes } from "./Sugestoes";
import { Campo, Grade, Secao, ligar } from "./Campos";
import type { SetCampo } from "./Campos";

export function SecaoMotorista({
  form,
  set,
  motoristas,
  escolhido,
  onEscolher,
  novo,
}: {
  form: Form;
  set: SetCampo;
  motoristas: MotoristaConhecido[];
  escolhido: string | null;
  onEscolher: (m: MotoristaConhecido | null) => void;
  novo: boolean;
}) {
  // Motoristas ja cadastrados cujo nome contem o que foi digitado
  const [aberta, setAberta] = useState(false);
  const nome = form.motorista.trim();
  const url = novo && aberta && nome ? `/api/registros/sugestoes?motorista=${encodeURIComponent(nome)}` : null;
  const nomes = useSugestoes<MotoristaConhecido>(url);
  const temAjudante = Boolean(form.aj1 || form.aj1rg || form.aj2 || form.aj2rg);
  return (
    <Secao titulo="Motorista">
      <EscolhaMotorista motoristas={motoristas} escolhido={escolhido} onEscolher={onEscolher} />

      <Campo rotulo="Nome do motorista" obrigatorio>
        <div className="relative">
          <input
            className="campo"
            autoComplete="off"
            {...ligar(form, set, "motorista")}
            onFocus={() => setAberta(true)}
            onBlur={() => setAberta(false)}
            onChange={(e) => {
              set("motorista", e.target.value);
              setAberta(true);
            }}
          />
          {url && (
            <ListaSugestoes
              itens={nomes}
              chave={(m) => m.cpf}
              onEscolher={(m) => {
                onEscolher(m);
                setAberta(false);
              }}
            >
              {(m) => (
                <>
                  <b className="block">{m.motorista}</b>
                  <span className="text-sm text-mu">
                    CPF {cpfF(m.cpf)}
                    {m.agregado ? " · Agregado" : m.ultima ? ` · última vez ${fD(m.ultima)}` : ""}
                  </span>
                </>
              )}
            </ListaSugestoes>
          )}
        </div>
      </Campo>

      <Grade>
        <Campo rotulo="CPF" obrigatorio>
          <input
            className="campo"
            inputMode="numeric"
            autoComplete="off"
            placeholder="000.000.000-00"
            {...ligar(form, set, "cpf")}
            onChange={(e) => set("cpf", cpfMask(e.target.value))}
          />
        </Campo>
        <Campo rotulo="RG">
          <input className="campo" autoComplete="off" {...ligar(form, set, "rg")} />
        </Campo>
        <Campo rotulo="CNH">
          <input className="campo" inputMode="numeric" autoComplete="off" {...ligar(form, set, "cnh")} />
        </Campo>
        <Campo rotulo="Telefone">
          <input className="campo" inputMode="tel" autoComplete="off" {...ligar(form, set, "telefone")} />
        </Campo>
      </Grade>

      <details open={temAjudante} className="rounded-[12px] border border-ln p-3">
        <summary className="flex min-h-[44px] cursor-pointer items-center font-semibold text-blt">
          Ajudantes (até 2 entram pela eclusa)
        </summary>
        <div className="mt-3">
          <Grade>
            <Campo rotulo="Ajudante 1">
              <input className="campo" autoComplete="off" {...ligar(form, set, "aj1")} />
            </Campo>
            <Campo rotulo="RG ajudante 1">
              <input className="campo" autoComplete="off" {...ligar(form, set, "aj1rg")} />
            </Campo>
            <Campo rotulo="Ajudante 2">
              <input className="campo" autoComplete="off" {...ligar(form, set, "aj2")} />
            </Campo>
            <Campo rotulo="RG ajudante 2">
              <input className="campo" autoComplete="off" {...ligar(form, set, "aj2rg")} />
            </Campo>
          </Grade>
        </div>
      </details>
    </Secao>
  );
}
