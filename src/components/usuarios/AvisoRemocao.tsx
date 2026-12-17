"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { fD } from "@/lib/formato";

/**
 * Faixa para o admin que outro admin pediu para remover. Aparece em toda tela
 * ate ele cancelar ou o prazo vencer.
 */
export function AvisoRemocao({ id, pedidoPor, venceEm }: { id: string; pedidoPor: string; venceEm: string }) {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function cancelar() {
    setOcupado(true);
    try {
      await api("/api/usuarios/remocao", { method: "DELETE", body: { id } });
      router.refresh();
    } catch (x) {
      setErro((x as Error).message);
      setOcupado(false);
    }
  }

  return (
    <div className="miolo pb-0 pt-3">
      <div className="rounded-2xl border-[1.5px] border-or bg-orb p-3" role="alert">
        <p className="m-0 font-semibold">
          {pedidoPor} pediu para tirar você da administração. Se você não cancelar, perde o acesso em {fD(venceEm)}.
        </p>
        <button type="button" className="btn btn-o mt-2" onClick={cancelar} disabled={ocupado}>
          Cancelar a remoção
        </button>
        {erro && <p className="erro mt-1">{erro}</p>}
      </div>
    </div>
  );
}
