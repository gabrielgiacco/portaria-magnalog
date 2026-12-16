import { Segmentado } from "@/components/ui/Segmentado";
import type { Form } from "./tipos";
import { Campo, Grade, Rotulo, Secao, ligar } from "./Campos";
import type { SetCampo } from "./Campos";

const LACRES = [
  { valor: "com" as const, rotulo: "Com lacres" },
  { valor: "sem" as const, rotulo: "Sem lacres" },
];

export function SecaoLacres({ form, set }: { form: Form; set: SetCampo }) {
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
        <Campo rotulo="Horário de entrada">
          <input type="datetime-local" className="campo" value={form.entrada} onChange={(e) => set("entrada", e.target.value)} />
          <small className="mt-1 block text-sm text-mu">Em branco = agora.</small>
        </Campo>
      </Grade>

      <Campo rotulo="Observações">
        <textarea className="campo min-h-[88px]" rows={3} {...ligar(form, set, "obs")} />
      </Campo>
    </Secao>
  );
}
