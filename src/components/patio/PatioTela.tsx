"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CardCarreta } from "@/components/patio/CardCarreta";
import { CardVeiculo } from "@/components/patio/CardVeiculo";
import { DetalheRegistro, type ModoDetalhe } from "@/components/registro/DetalheRegistro";
import { useEquipe } from "@/components/EquipeProvider";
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
    <div className="miolo">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[26px]">No pátio agora</h2>
        {ordenada && (
          <span className="tag tag-p">
            {veiculos} {veiculos === 1 ? "veículo" : "veículos"}
            {aguardando > 0 && ` · ${aguardando} aguardando liberação`}
            {carretas.length > 0 && ` · ${carretas.length} ${carretas.length === 1 ? "carreta guardada" : "carretas guardadas"}`}
          </span>
        )}
      </div>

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
            <section key={g.titulo} className="mb-6">
              <h3 className="mb-[10px] text-[15px] font-semibold text-mu">{g.titulo}</h3>
              <div className="grid gap-[14px] [grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr))]">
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
        <section className="mb-6">
          <h3 className="mb-[10px] text-[15px] font-semibold text-mu">Carretas guardadas no pátio (o cavalo já saiu)</h3>
          <div className="grid gap-[14px] [grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr))]">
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

      <DetalheRegistro r={sel?.r ?? null} modo={sel?.modo} onFechar={fechar} onMudou={recarregar} />
    </div>
  );
}
