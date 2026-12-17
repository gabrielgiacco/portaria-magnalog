import { useState } from "react";
import { placaMask, placaValida } from "@/lib/placa";
import type { PlacaSugerida } from "@/lib/placa-conhecida";
import { ListaSugestoes, useSugestoes } from "./Sugestoes";
import type { Form } from "./tipos";
import { Campo, ligar } from "./Campos";
import type { SetCampo } from "./Campos";

export const PLACA_PROPS = { autoComplete: "off", autoCapitalize: "characters", spellCheck: false } as const;

/**
 * Placa do cavalo. No cadastro novo o cursor ja comeca aqui e, enquanto se
 * digita, aparecem as placas ja vistas que comecam igual (somem com a placa completa).
 */
export function CampoPlaca({ form, set, novo, empresaId }: { form: Form; set: SetCampo; novo: boolean; empresaId: string }) {
  const [aberta, setAberta] = useState(false);
  const url =
    novo && aberta && form.placa && !placaValida(form.placa)
      ? `/api/registros/sugestoes?placa=${form.placa}${empresaId ? `&empresa=${empresaId}` : ""}`
      : null;
  const placas = useSugestoes<PlacaSugerida>(url);
  return (
    <Campo rotulo="Placa do cavalo" obrigatorio>
      <div className="relative">
        <input
          {...PLACA_PROPS}
          {...ligar(form, set, "placa")}
          className="campo campo-c font-cond text-[20px] tracking-[.08em]"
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
            className="left-0 w-[calc(200%+8px)]"
            onEscolher={(p) => {
              set("placa", p.placa);
              setAberta(false);
            }}
          >
            {(p) => (
              <>
                <b className="block font-cond text-[19px] tracking-[.08em]">{p.placa}</b>
                <span className="text-sm text-mu">
                  {p.motorista}
                  {p.agregado && " · Agregado"}
                </span>
              </>
            )}
          </ListaSugestoes>
        )}
      </div>
    </Campo>
  );
}
