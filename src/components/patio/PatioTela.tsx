"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CardCarreta } from "@/components/patio/CardCarreta";
import { CardVeiculo } from "@/components/patio/CardVeiculo";
import { DetalheRegistro, type ModoDetalhe } from "@/components/registro/DetalheRegistro";
import { useEquipe } from "@/components/EquipeProvider";
import { useEntrada } from "@/components/entrada/EntradaProvider";
import { useRegistros } from "@/hooks/useRegistros";
import { guardada, type RegistroDTO } from "@/lib/registro-tipos";

type Grupo = { titulo: string; itens: RegistroDTO[] };

/**
 * Quem esta no patio agora, em cards. Recarrega sozinho (ver useRegistros).
 * Porteiro de varias empresas ve todas juntas, com a etiqueta e um filtro.
 */
export function PatioTela() {
  const { empresas, empresaDe, varias, ehEscritorio } = useEquipe();
  const [filtro, setFiltro] = useState("");
  const visiveis = filtro ? empresas.filter((e) => e.id === filtro) : empresas;
  // Cada empresa decide se a saida exige liberacao
  const exige = visiveis.some((e) => e.exigeLiberacao);
  const exigeDe = useCallback((r: RegistroDTO) => empresaDe(r.empresaId).exigeLiberacao, [empresaDe]);
  const nomeDe = (r: RegistroDTO) => (varias ? empresaDe(r.empresaId).nome : undefined);
  const { lista: todos, erro, recarregar } = useRegistros({ escopo: "patio" });
  const lista = useMemo(() => (todos && filtro ? todos.filter((r) => r.empresaId === filtro) : todos), [todos, filtro]);
  const [agora, setAgora] = useState(() => Date.now());
  const [sel, setSel] = useState<{ r: RegistroDTO; modo: ModoDetalhe } | null>(null);
  const fechar = useCallback(() => setSel(null), []);
  const { versao } = useEntrada();

  // Entrada registrada na janela: recarrega na hora (sem esperar os 20 s)
  useEffect(() => {
    if (versao > 0) recarregar();
  }, [versao, recarregar]);

  // Atualiza as duracoes a cada minuto.
  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  const ordenada = useMemo(
    () => (lista ? [...lista].sort((a, b) => new Date(a.entrada).getTime() - new Date(b.entrada).getTime()) : null),
    [lista],
  );

  // Carretas guardadas (o cavalo ja saiu) ficam numa secao propria, mais antigas primeiro pela saida do cavalo.
  const carretas = useMemo(
    () => (lista ? lista.filter(guardada).sort((a, b) => new Date(a.saida!).getTime() - new Date(b.saida!).getTime()) : []),
    [lista],
  );

  const grupos = useMemo<Grupo[]>(() => {
    if (!ordenada) return [];
    const caminhoes = ordenada.filter((r) => !guardada(r));
    if (!exige) return [{ titulo: "No pátio", itens: caminhoes }];
    const espera = (r: RegistroDTO) => r.status === "PATIO" && exigeDe(r);
    return [
      { titulo: "Aguardando liberação do escritório", itens: caminhoes.filter(espera) },
      { titulo: "Liberados para sair", itens: caminhoes.filter((r) => !espera(r)) },
    ];
  }, [ordenada, exige, exigeDe]);

  const aguardando = exige && ordenada ? ordenada.filter((r) => r.status === "PATIO" && exigeDe(r)).length : 0;
  const veiculos = ordenada ? ordenada.length - carretas.length : 0;
  const total = ordenada?.length ?? 0;

  return (
    <div className="miolo pt-3">
      {varias && (
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Empresa">
          {[{ id: "", nome: "Todas" }, ...empresas].map((e) => (
            <button
              key={e.id}
              type="button"
              aria-pressed={filtro === e.id}
              onClick={() => setFiltro(e.id)}
              className={`rounded-full border-[1.5px] px-4 py-[6px] text-[14px] font-semibold ${filtro === e.id ? "border-bl bg-bl text-white" : "border-ln bg-pn"}`}
            >
              {e.nome}
            </button>
          ))}
        </div>
      )}

      {ordenada && (
        <div className={`mb-3 grid gap-2 ${exige ? "grid-cols-3" : "grid-cols-2"}`}>
          <Conta n={veiculos} texto="no pátio" />
          {exige && <Conta n={aguardando} texto="aguardando" />}
          <Conta n={carretas.length} texto={carretas.length === 1 ? "carreta" : "carretas"} />
        </div>
      )}

      {erro && <p className="erro" role="alert">{erro}</p>}

      {!ordenada ? (
        !erro && <p className="text-mu">Carregando…</p>
      ) : total === 0 ? (
        <div className="rounded-2xl border-[1.5px] border-dashed border-ln p-8 text-center text-mu">
          Nenhum veículo no pátio agora.
        </div>
      ) : (
        grupos
          .filter((g) => g.itens.length > 0)
          .map((g) => (
            <section key={g.titulo} className="mb-4">
              <h3 className="mb-[6px] text-[14px] font-semibold text-mu">{g.titulo}</h3>
              <div className="grid gap-[10px] [grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr))]">
                {g.itens.map((r) => (
                  <CardVeiculo
                    key={r.id}
                    r={r}
                    agora={agora}
                    exige={exigeDe(r)}
                    empresa={nomeDe(r)}
                    ehEscritorio={ehEscritorio}
                    onDetalhes={() => setSel({ r, modo: "detalhe" })}
                    onLiberar={() => setSel({ r, modo: "liberar" })}
                    onSaida={() => setSel({ r, modo: "saida" })}
                  />
                ))}
              </div>
            </section>
          ))
      )}

      {carretas.length > 0 && (
        <section className="mb-4">
          <h3 className="mb-[6px] text-[14px] font-semibold text-mu">Carretas guardadas no pátio (o cavalo já saiu)</h3>
          <div className="grid gap-[10px] [grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr))]">
            {carretas.map((r) => (
              <CardCarreta
                key={r.id}
                r={r}
                agora={agora}
                exige={exigeDe(r)}
                empresa={nomeDe(r)}
                ehEscritorio={ehEscritorio}
                onDetalhes={() => setSel({ r, modo: "detalhe" })}
                onLiberar={() => setSel({ r, modo: "liberar" })}
                onRetirada={() => setSel({ r, modo: "retirada" })}
              />
            ))}
          </div>
        </section>
      )}

      <DetalheRegistro r={sel?.r ?? null} modo={sel?.modo} onFechar={fechar} onMudou={recarregar} />
    </div>
  );
}

function Conta({ n, texto }: { n: number; texto: string }) {
  return (
    <div className="rounded-[12px] bg-pn px-3 py-2">
      <b className="block font-semi text-[22px] leading-none">{n}</b>
      <span className="text-[12px] text-mu">{texto}</span>
    </div>
  );
}
