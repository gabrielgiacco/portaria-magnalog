import { useState } from "react";
import { cpfF } from "@/lib/cpf";
import { fD } from "@/lib/formato";
import type { MotoristaConhecido } from "@/lib/placa-conhecida";
import { ListaSugestoes, useSugestoes } from "./Sugestoes";
import type { Form } from "./tipos";
import { Campo, ligar } from "./Campos";
import type { SetCampo } from "./Campos";

/** Nome do motorista. No cadastro novo sugere quem ja veio; tocar puxa os dados dele. */
export function CampoNome({
  form,
  set,
  novo,
  empresaId,
  onEscolher,
}: {
  form: Form;
  set: SetCampo;
  novo: boolean;
  empresaId: string;
  onEscolher: (m: MotoristaConhecido) => void;
}) {
  const [aberta, setAberta] = useState(false);
  const nome = form.motorista.trim();
  const url =
    novo && aberta && nome
      ? `/api/registros/sugestoes?motorista=${encodeURIComponent(nome)}${empresaId ? `&empresa=${empresaId}` : ""}`
      : null;
  const nomes = useSugestoes<MotoristaConhecido>(url);
  return (
    <Campo rotulo="Motorista" obrigatorio>
      <div className="relative">
        <input
          className="campo campo-c"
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
  );
}
