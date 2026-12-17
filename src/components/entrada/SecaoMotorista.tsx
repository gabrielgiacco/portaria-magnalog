import { cpfMask } from "@/lib/cpf";
import type { MotoristaConhecido } from "@/lib/placa-conhecida";
import type { Form } from "./tipos";
import { EscolhaMotorista } from "./EscolhaMotorista";
import { Campo, Grade, Secao, ligar } from "./Campos";
import type { SetCampo } from "./Campos";

export function SecaoMotorista({
  form,
  set,
  motoristas,
  escolhido,
  onEscolher,
}: {
  form: Form;
  set: SetCampo;
  motoristas: MotoristaConhecido[];
  escolhido: string | null;
  onEscolher: (m: MotoristaConhecido | null) => void;
}) {
  const temAjudante = Boolean(form.aj1 || form.aj1rg || form.aj2 || form.aj2rg);
  return (
    <Secao titulo="Motorista">
      <EscolhaMotorista motoristas={motoristas} escolhido={escolhido} onEscolher={onEscolher} />

      <Campo rotulo="Nome do motorista" obrigatorio>
        <input className="campo" autoComplete="off" {...ligar(form, set, "motorista")} />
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
