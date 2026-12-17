import { Segmentado } from "@/components/ui/Segmentado";
import type { Form } from "./tipos";
import { Campo, Grade, Rotulo, Secao, ligar } from "./Campos";
import type { SetCampo } from "./Campos";

const LACRES = [
  { valor: "com" as const, rotulo: "Com lacres" },
  { valor: "sem" as const, rotulo: "Sem lacres" },
];

/** editando: so na correcao de um registro o horario de entrada aparece. */
export function SecaoLacres({ form, set, editando }: { form: Form; set: SetCampo; editando: boolean }) {
  return (
    <Secao titulo="Lacres e observações">
      <div className="grid gap-1">
        <Rotulo texto="Lacres" />
        <Segmentado opcoes={LACRES} valor={form.lacres} onChange={(v) => set("lacres", v)} rotulo="Lacres" />
      </div>

      <Grade>
        <Campo rotulo="Nº dos lacres">
          <input className="campo" autoComplete="off" {...ligar(form, set, "lacresEnt")} />
        </Campo>
        {editando && (
          <Campo rotulo="Horário de entrada">
            <input type="datetime-local" className="campo" value={form.entrada} onChange={(e) => set("entrada", e.target.value)} />
          </Campo>
        )}
      </Grade>

      <Campo rotulo="Observações">
        <textarea className="campo min-h-[88px]" rows={3} {...ligar(form, set, "obs")} />
      </Campo>
    </Secao>
  );
}
