"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { fD, fT } from "@/lib/formato";
import type { ComprovanteMotorista, ConsultaMotorista, EmpresaDTO } from "@/lib/registro-tipos";
import { type Credencial, registrarCiencia } from "./credencial";

/** Regras da empresa e o botao "Li e estou ciente" (ou a confirmacao ja dada). */
export function RegrasEmpresa({
  empresa,
  registro,
  cred,
  onDados,
}: {
  empresa: EmpresaDTO;
  registro: ComprovanteMotorista;
  cred: Credencial;
  onDados: (d: ConsultaMotorista) => void;
}) {
  const toast = useToast();
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  if (!empresa.regras.length) {
    return <p className="text-mu">Esta empresa ainda não cadastrou regras.</p>;
  }

  async function ciente() {
    setEnviando(true);
    setErro("");
    try {
      const dados = await registrarCiencia(cred, registro.id);
      onDados(dados);
      toast("Ciência registrada.");
    } catch {
      setErro("Não foi possível registrar agora — avise a portaria.");
    } finally {
      setEnviando(false);
    }
  }

  const ciencia = registro.ciencia ? new Date(registro.ciencia) : null;

  return (
    <section>
      <h2 className="text-[24px]">Regras da {empresa.nome}</h2>
      <p className="mt-1 text-mu">Leia antes de circular com o caminhão.</p>
      <ol className="mt-3 grid list-decimal gap-3 pl-5">
        {empresa.regras.map((t, i) => (
          <li key={i} className="pl-1">{t}</li>
        ))}
      </ol>

      <div className="mt-5">
        {ciencia ? (
          <p className="rounded-xl bg-okb px-4 py-3 font-semibold text-okt">
            ✓ Você confirmou que leu as regras em {fD(ciencia)} às {fT(ciencia)}.
          </p>
        ) : (
          <button type="button" onClick={ciente} disabled={enviando} className="btn btn-o w-full">
            {enviando ? "Aguarde…" : "Li e estou ciente de todos os itens"}
          </button>
        )}
        <p className="erro" role="alert">{erro}</p>
      </div>
    </section>
  );
}
