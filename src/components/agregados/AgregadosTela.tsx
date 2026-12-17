"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Placa } from "@/components/Placa";
import { useEquipe } from "@/components/EquipeProvider";
import { useToast } from "@/components/ui/Toast";
import { FormAgregado } from "@/components/agregados/FormAgregado";
import { api } from "@/lib/api";
import { cpfF, cpfN } from "@/lib/cpf";
import { placaN } from "@/lib/placa";
import type { AgregadoDTO } from "@/lib/agregado";

/**
 * Lista de agregados: cavalos e motoristas que a Magnalog conhece e autoriza.
 * Escritorio cadastra, corrige, bloqueia e apaga; a portaria so consulta.
 */
export function AgregadosTela() {
  const { ehEscritorio } = useEquipe();
  const toast = useToast();
  const [lista, setLista] = useState<AgregadoDTO[] | null>(null);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");
  const [editando, setEditando] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      setLista(await api<AgregadoDTO[]>("/api/agregados"));
      setErro("");
    } catch (e) {
      setErro((e as Error).message);
    }
  }, []);
  useEffect(() => {
    carregar();
  }, [carregar]);

  const filtrada = useMemo(() => {
    const t = busca.trim().toLowerCase();
    if (!lista || !t) return lista;
    const p = placaN(busca);
    const d = busca.replace(/\D/g, "");
    return lista.filter(
      (a) => a.motorista.toLowerCase().includes(t) || (p && a.placa.includes(p)) || (d.length >= 3 && cpfN(a.cpf).includes(d)),
    );
  }, [lista, busca]);

  async function acao(fn: () => Promise<unknown>, msg: string) {
    try {
      await fn();
      toast(msg);
      carregar();
    } catch (e) {
      toast((e as Error).message);
    }
  }

  const bloquear = (a: AgregadoDTO) =>
    acao(
      () => api(`/api/agregados/${a.id}`, { method: "PATCH", body: { ativo: !a.ativo } }),
      a.ativo ? `${a.placa} bloqueado: a portaria verá o aviso em vermelho.` : `${a.placa} autorizado de novo.`,
    );

  const apagar = (a: AgregadoDTO) => {
    if (!window.confirm(`Apagar o cadastro de ${a.motorista} (${a.placa})? As entradas antigas continuam no histórico.`)) return;
    acao(() => api(`/api/agregados/${a.id}`, { method: "DELETE" }), `Cadastro de ${a.placa} apagado.`);
  };

  const ativos = lista?.filter((a) => a.ativo).length ?? 0;

  return (
    <div className="miolo max-w-[760px]">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[26px]">Agregados</h2>
        {lista && <span className="tag tag-k">{ativos} autorizados</span>}
      </div>
      <p className="m-0 text-sm text-mu">
        Na Entrada, a placa de um agregado autorizado já mostra o aviso verde e preenche o motorista.
        {!ehEscritorio && " Só o escritório cadastra ou bloqueia."}
      </p>

      {ehEscritorio && (
        <div className="mt-4">
          <FormAgregado
            onSalvo={(a) => {
              toast(`${a.motorista} (${a.placa}) cadastrado.`);
              carregar();
            }}
          />
        </div>
      )}

      <input
        className="campo mt-5"
        type="search"
        placeholder="Buscar por placa, nome ou CPF"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        aria-label="Buscar agregado"
      />
      {erro && <p className="erro" role="alert">{erro}</p>}

      {!filtrada ? (
        <p className="text-mu">Carregando…</p>
      ) : filtrada.length === 0 ? (
        <div className="mt-3 rounded-2xl border-[1.5px] border-dashed border-ln p-8 text-center text-mu">
          {lista?.length ? "Nenhum agregado com essa busca." : "Nenhum agregado cadastrado ainda."}
        </div>
      ) : (
        <ul className="m-0 mt-2 list-none p-0">
          {filtrada.map((a) =>
            editando === a.id ? (
              <li key={a.id} className="py-3">
                <FormAgregado
                  atual={a}
                  onSalvo={() => {
                    setEditando(null);
                    toast("Cadastro corrigido.");
                    carregar();
                  }}
                  onCancelar={() => setEditando(null)}
                />
              </li>
            ) : (
              <li key={a.id} className={`flex flex-wrap items-center gap-3 border-b border-ln py-3 ${a.ativo ? "" : "opacity-70"}`}>
                <Placa placa={a.placa} tamanho="s" />
                <div className="min-w-[160px] flex-1">
                  <b className="block font-semibold">{a.motorista}</b>
                  <span className="block text-sm text-mu">
                    CPF {cpfF(a.cpf)}
                    {a.telefone && ` · ${a.telefone}`}
                  </span>
                </div>
                {a.ativo ? <span className="tag tag-k">Autorizado</span> : <span className="tag tag-p">Bloqueado</span>}
                {ehEscritorio && (
                  <div className="flex flex-wrap gap-2">
                    <button className="btn btn-g min-h-[44px]" onClick={() => setEditando(a.id)}>
                      Corrigir
                    </button>
                    <button className={`btn min-h-[44px] ${a.ativo ? "btn-r" : "btn-g"}`} onClick={() => bloquear(a)}>
                      {a.ativo ? "Bloquear" : "Autorizar"}
                    </button>
                    <button className="btn btn-g min-h-[44px]" onClick={() => apagar(a)}>
                      Apagar
                    </button>
                  </div>
                )}
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}
