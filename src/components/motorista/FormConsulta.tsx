"use client";

import { useState } from "react";
import { cpfMask, cpfN } from "@/lib/cpf";
import { placaMask, placaN } from "@/lib/placa";
import type { Credencial } from "./credencial";

/** Tela de entrada do motorista: faixa azul e cartao com CPF + placa. */
export function FormConsulta({
  inicial,
  erro,
  enviando,
  onEnviar,
}: {
  inicial: Credencial;
  erro: string;
  enviando: boolean;
  onEnviar: (c: Credencial) => void;
}) {
  const [cpf, setCpf] = useState(inicial.cpf);
  const [placa, setPlaca] = useState(inicial.placa);
  const [erroLocal, setErroLocal] = useState("");

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const c = { cpf: cpfN(cpf), placa: placaN(placa) };
    if (c.cpf.length !== 11) {
      setErroLocal("Digite o CPF completo.");
      return;
    }
    if (c.placa.length !== 7) {
      setErroLocal("Digite a placa completa.");
      return;
    }
    setErroLocal("");
    onEnviar(c);
  }

  return (
    <main>
      <div className="faixa">
        <div className="mx-auto max-w-[640px] pb-[clamp(40px,7vw,60px)] pt-[clamp(30px,6vw,56px)]">
          <h1 className="text-[clamp(32px,7vw,44px)]">Seu comprovante</h1>
          <p className="mt-3 text-[17px] text-[#dfe7ff]">
            Entre com seu CPF e a placa do caminhão para ver o horário de entrada, a liberação e a saída, e as regras da empresa. Você só
            consulta: quem altera é a portaria e o escritório.
          </p>
        </div>
      </div>

      <div className="relative mx-auto -mt-[26px] max-w-[640px] px-[max(4vw,16px)] pb-12">
        <div className="rounded-2xl bg-bg p-5 shadow-[0_6px_24px_rgba(10,20,50,.16)] sm:p-6">
          <form onSubmit={enviar} className="grid gap-4" noValidate>
            <label>
              <span className="rotulo">CPF</span>
              <input
                className="campo"
                inputMode="numeric"
                autoComplete="off"
                value={cpfMask(cpf)}
                onChange={(e) => setCpf(cpfN(e.target.value))}
                placeholder="000.000.000-00"
              />
            </label>
            <label>
              <span className="rotulo">Placa do caminhão (cavalo ou carreta)</span>
              <input
                className="campo"
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                value={placa}
                onChange={(e) => setPlaca(placaMask(e.target.value))}
                placeholder="ABC1D23"
              />
            </label>
            <button className="btn btn-o w-full" disabled={enviando}>
              {enviando ? "Aguarde…" : "Ver meu comprovante"}
            </button>
            <p className="erro" role="alert">{erroLocal || erro}</p>
          </form>
        </div>
      </div>
    </main>
  );
}
