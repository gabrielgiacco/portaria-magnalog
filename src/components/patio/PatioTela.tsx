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

/** Quem esta no patio agora, em cards. Recarrega sozinho (ver useRegistros). */
export function PatioTela() {
  const { empresa, ehEscritorio } = useEquipe();
  const exige = empresa.exigeLiberacao;
  const { lista, erro, recarregar } = useRegistros({ escopo: "patio" });
  const [agora, setAgora] = useState(() => Date.now());
  const [sel, setSel] = useState<{ r: RegistroDTO; modo: ModoDetalhe } | null>(null);
  const fechar = useCallback(() => setSel(null), []);
  const { abrir, versao } = useEntrada();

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
    return [
      { titulo: "Aguardando liberação do escritório", itens: caminhoes.filter((r) => r.status === "PATIO") },
      { titulo: "Liberados para sair", itens: caminhoes.filter((r) => r.status === "LIBERADO") },
    ];
  }, [ordenada, exige]);

  const aguardando = exige && ordenada ? ordenada.filter((r) => r.status === "PATIO").length : 0;
  const veiculos = ordenada ? ordenada.length - carretas.length : 0;
  const total = ordenada?.length ?? 0;

  return (
    <div className="miolo pb-24 pt-3">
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
                    exige={exige}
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
                exige={exige}
                ehEscritorio={ehEscritorio}
                onDetalhes={() => setSel({ r, modo: "detalhe" })}
                onLiberar={() => setSel({ r, modo: "liberar" })}
                onRetirada={() => setSel({ r, modo: "retirada" })}
              />
            ))}
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={abrir}
        className="btn btn-o fixed bottom-4 right-4 z-20 min-h-[54px] rounded-full px-6 text-[18px] shadow-[0_6px_16px_rgba(232,89,12,.45)]"
      >
        ＋ Entrada
      </button>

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
