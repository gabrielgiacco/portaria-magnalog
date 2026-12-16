import { Segmentado } from "@/components/ui/Segmentado";
import { NOME_OPERACAO } from "@/lib/registro-tipos";
import type { Operacao } from "@/lib/registro-tipos";
import type { Form } from "./tipos";
import { Campo, Grade, Rotulo, Secao, ligar } from "./Campos";
import type { SetCampo } from "./Campos";

const OPERACOES: { valor: Operacao; rotulo: string }[] = [
  { valor: "DESCARGA", rotulo: NOME_OPERACAO.DESCARGA },
  { valor: "COLETA", rotulo: NOME_OPERACAO.COLETA },
];

export function SecaoOperacao({ form, set, setores }: { form: Form; set: SetCampo; setores: string[] }) {
  // Setor de um registro antigo pode nao estar mais na lista: mantem o valor.
  const opcoesSetor = form.setor && !setores.includes(form.setor) ? [...setores, form.setor] : setores;
  return (
    <Secao titulo="Operação">
      <div className="grid gap-1">
        <Rotulo texto="Tipo" obrigatorio />
        <Segmentado opcoes={OPERACOES} valor={form.operacao} onChange={(v) => set("operacao", v)} rotulo="Tipo de operação" />
      </div>

      <Grade>
        <Campo rotulo="Transportadora / agregado">
          <input className="campo" autoComplete="off" {...ligar(form, set, "transportadora")} />
        </Campo>
        <Campo rotulo="Fornecedor / cliente">
          <input className="campo" autoComplete="off" {...ligar(form, set, "fornecedor")} />
        </Campo>
        <Campo rotulo="Setor">
          <select className="campo" {...ligar(form, set, "setor")}>
            <option value="">—</option>
            {opcoesSetor.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Campo>
        <Campo rotulo="Doca">
          <input className="campo" autoComplete="off" {...ligar(form, set, "doca")} />
        </Campo>
        <Campo rotulo="Nº da nota fiscal">
          <input className="campo" inputMode="numeric" autoComplete="off" {...ligar(form, set, "nf")} />
        </Campo>
        <Campo rotulo="Agendamento">
          <input className="campo" autoComplete="off" {...ligar(form, set, "agendamento")} />
        </Campo>
        <Campo rotulo="Senha">
          <input className="campo" autoComplete="off" {...ligar(form, set, "senha")} />
        </Campo>
      </Grade>
    </Secao>
  );
}
