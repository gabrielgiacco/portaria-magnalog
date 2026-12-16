"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useEquipe } from "@/components/EquipeProvider";
import { useToast } from "@/components/ui/Toast";
import { msgErro } from "./util";

/** Liga/desliga a exigencia de liberacao do escritorio para a saida. */
export function LiberacaoSaida() {
  const { empresa, ehEscritorio } = useEquipe();
  const router = useRouter();
  const avisar = useToast();
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function mudar(exige: boolean) {
    setSalvando(true);
    setErro("");
    try {
      await api("/api/empresa", { method: "PATCH", body: { exigeLiberacao: exige } });
      avisar(exige ? "Saída só com liberação do escritório." : "Portaria registra a saída sem liberação.");
      router.refresh();
    } catch (e) {
      setErro(msgErro(e));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <p className="text-mu">
        Com a liberação ligada, a portaria só registra a saída depois que alguém do escritório liberar no sistema — de
        onde estiver. A liberação fica gravada como carimbo digital, com nome e horário.
      </p>
      <label className="mt-3 flex min-h-[48px] cursor-pointer items-center gap-3 font-semibold">
        <input
          type="checkbox"
          className="h-6 w-6 accent-bl"
          checked={empresa.exigeLiberacao}
          disabled={!ehEscritorio || salvando}
          onChange={(e) => mudar(e.target.checked)}
        />
        Exigir liberação do escritório para a saída
      </label>
      {erro && <p className="erro">{erro}</p>}
    </>
  );
}
