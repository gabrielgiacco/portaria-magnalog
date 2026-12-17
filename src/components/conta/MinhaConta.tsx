"use client";

import { useCallback, useEffect, useState } from "react";
import { useEquipe } from "@/components/EquipeProvider";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import type { SituacaoEmpresa } from "@/lib/acesso";

const TEXTO: Record<NonNullable<SituacaoEmpresa["status"]>, string> = {
  APROVADO: "Você atende",
  PENDENTE: "Aguardando o administrador",
  RECUSADO: "Pedido recusado",
  REMOVIDO: "Acesso retirado",
  SUSPENSO: "Parado por inatividade",
};

/** Porteiro ve em quais empresas trabalha e pede acesso a outra (quando ela entrar no condominio). */
export function MinhaConta() {
  const { eu } = useEquipe();
  const toast = useToast();
  const [lista, setLista] = useState<SituacaoEmpresa[] | null>(null);
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState("");

  const carregar = useCallback(() => {
    api<SituacaoEmpresa[]>("/api/conta")
      .then(setLista)
      .catch((x) => setErro((x as Error).message));
  }, []);
  useEffect(() => {
    carregar();
  }, [carregar]);

  async function pedir(e: SituacaoEmpresa) {
    setOcupado(e.id);
    try {
      await api("/api/conta", { body: { empresaId: e.id } });
      toast(`Pedido enviado ao administrador da ${e.nome}.`);
      carregar();
    } catch (x) {
      toast((x as Error).message);
    } finally {
      setOcupado("");
    }
  }

  return (
    <div className="miolo max-w-[640px]">
      <h2 className="text-[26px]">Minha conta</h2>
      <p className="text-mu">
        {eu.nome} · usuário <b>{eu.usuario}</b>
      </p>

      <h3 className="mb-2 mt-5 text-[18px]">Empresas</h3>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {!lista && !erro && <p className="text-mu">Carregando…</p>}
      <ul className="grid gap-2">
        {lista?.map((e) => (
          <li key={e.id} className="flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border-[1.5px] border-ln bg-pn px-3 py-2">
            <div className="min-w-0">
              <b className="block truncate">{e.nome}</b>
              <span className={`text-sm ${e.status === "APROVADO" ? "text-okt" : "text-mu"}`}>{e.status ? TEXTO[e.status] : "Você não atende"}</span>
            </div>
            {e.status !== "APROVADO" && e.status !== "PENDENTE" && (
              <button type="button" className="btn btn-g flex-none" disabled={ocupado === e.id} onClick={() => pedir(e)}>
                Pedir acesso
              </button>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-mu">O administrador de cada empresa aprova quem trabalha com ela.</p>
    </div>
  );
}
