"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEquipe } from "@/components/EquipeProvider";
import { CamposEntrada } from "./CamposEntrada";
import { useEntrada } from "./EntradaProvider";
import { useFormEntrada } from "./useFormEntrada";

/**
 * /entrada?editar=<id>: correcao de um registro (vem do Historico).
 * /entrada sem id (link antigo ou favorito): abre a janela de nova entrada no Patio.
 */
export function Entrada() {
  const router = useRouter();
  const editarId = useSearchParams().get("editar") || null;
  const { abrir } = useEntrada();

  useEffect(() => {
    if (editarId) return;
    router.replace("/patio");
    abrir();
  }, [editarId, router, abrir]);

  if (!editarId) return null;
  return <EditarRegistro id={editarId} />;
}

function EditarRegistro({ id }: { id: string }) {
  const router = useRouter();
  const { empresaDe, ehEscritorio } = useEquipe();
  const h = useFormEntrada(id);
  const voltar = ehEscritorio ? "/historico" : "/patio";

  if (h.carregando) {
    return (
      <div className="miolo max-w-[700px]">
        <p className="text-mu">Carregando registro…</p>
      </div>
    );
  }
  if (h.erroCarga) {
    return (
      <div className="miolo max-w-[700px]">
        <p className="erro" role="alert">{h.erroCarga}</p>
        <Link href={voltar} className="btn btn-g mt-3">
          Voltar
        </Link>
      </div>
    );
  }

  return (
    <div className="miolo max-w-[700px]">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[24px]">Editar registro</h2>
          <p className="text-sm text-mu">A alteração fica marcada com seu nome e o horário.</p>
        </div>
        <button type="button" className="btn btn-g" onClick={() => router.push(voltar)}>
          Cancelar
        </button>
      </div>

      <form onSubmit={h.enviar} noValidate>
        <CamposEntrada h={h} setores={empresaDe(h.empresaId).setores} editando />
        <div className="sticky bottom-0 grid gap-1 bg-gradient-to-t from-bg to-transparent pb-3 pt-6">
          <button type="submit" className="btn btn-o w-full" disabled={h.enviando}>
            {h.enviando ? "Aguarde…" : "Salvar alterações"}
          </button>
          <div className="erro" role="alert">{h.erro}</div>
        </div>
      </form>
    </div>
  );
}
