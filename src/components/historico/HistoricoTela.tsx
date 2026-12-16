"use client";

import { useCallback, useMemo, useState } from "react";
import { LinhaHistorico } from "@/components/historico/LinhaHistorico";
import { PERIODOS, SITUACOES, casaBusca, casaSituacao, desdeDe, type Periodo, type Situacao } from "@/components/historico/filtro";
import { paraPlanilha } from "@/components/historico/planilha";
import { DetalheRegistro } from "@/components/registro/DetalheRegistro";
import { useEquipe } from "@/components/EquipeProvider";
import { Segmentado } from "@/components/ui/Segmentado";
import { useToast } from "@/components/ui/Toast";
import { useRegistros } from "@/hooks/useRegistros";
import { fDur } from "@/lib/formato";
import { dentro, type RegistroDTO } from "@/lib/registro-tipos";

const MAX_LINHAS = 300;

/** Historico: busca, periodo, situacao, indicadores e copia para o Excel. */
export function HistoricoTela() {
  const { empresa } = useEquipe();
  const toast = useToast();
  const [periodo, setPeriodo] = useState<Periodo>("30");
  const [situacao, setSituacao] = useState<Situacao>("todos");
  const [termo, setTermo] = useState("");
  const [sel, setSel] = useState<RegistroDTO | null>(null);
  const desde = useMemo(() => desdeDe(periodo), [periodo]);
  const { lista, erro, recarregar } = useRegistros({ desde });
  const fechar = useCallback(() => setSel(null), []);

  const filtrada = useMemo(
    () => (lista ? lista.filter((r) => casaSituacao(r, situacao) && casaBusca(r, termo)) : null),
    [lista, situacao, termo],
  );

  const noPatio = lista ? lista.filter(dentro).length : 0;
  const comSaida = filtrada ? filtrada.filter((r) => r.saida) : [];
  const permanencia =
    comSaida.length > 0
      ? fDur(comSaida.reduce((soma, r) => soma + (new Date(r.saida!).getTime() - new Date(r.entrada).getTime()), 0) / comSaida.length)
      : "—";

  async function copiar() {
    if (!filtrada) return;
    try {
      await navigator.clipboard.writeText(paraPlanilha(filtrada));
      const n = filtrada.length;
      toast(`${n} ${n === 1 ? "registro copiado" : "registros copiados"} — cole no Excel ou no Google Sheets.`);
    } catch {
      toast("O navegador não deixou copiar.");
    }
  }

  return (
    <div className="miolo">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[26px]">Histórico</h2>
        <button type="button" className="btn btn-g" onClick={copiar} disabled={!filtrada?.length}>
          Copiar para Excel
        </button>
      </div>

      <div className="mb-4 grid gap-3">
        <input
          type="search"
          className="campo"
          placeholder="Buscar placa, motorista, CPF, transportadora, fornecedor, NF…"
          aria-label="Buscar no histórico"
          value={termo}
          onChange={(e) => setTermo(e.target.value)}
        />
        <Segmentado compacto rotulo="Período" opcoes={PERIODOS} valor={periodo} onChange={setPeriodo} />
        <Segmentado compacto rotulo="Situação" opcoes={SITUACOES} valor={situacao} onChange={setSituacao} />
      </div>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <Kpi rotulo="Entradas no período" valor={filtrada ? String(filtrada.length) : "—"} />
        <Kpi rotulo="No pátio agora" valor={lista ? String(noPatio) : "—"} />
        <Kpi rotulo="Permanência média" valor={permanencia} />
      </div>

      {erro && <p className="erro" role="alert">{erro}</p>}

      {!filtrada ? (
        !erro && <p className="text-mu">Carregando…</p>
      ) : filtrada.length === 0 ? (
        <div className="rounded-2xl border-[1.5px] border-dashed border-ln p-8 text-center text-mu">
          Nenhum registro neste filtro.
        </div>
      ) : (
        <>
          <div>
            {filtrada.slice(0, MAX_LINHAS).map((r) => (
              <LinhaHistorico key={r.id} r={r} exige={empresa.exigeLiberacao} onAbrir={() => setSel(r)} />
            ))}
          </div>
          {filtrada.length > MAX_LINHAS && (
            <p className="mt-3 text-sm text-mu">Mostrando {MAX_LINHAS} de {filtrada.length} — use a busca para achar o resto.</p>
          )}
          {filtrada.some((r) => r.exemplo) && (
            <p className="mt-3 text-sm text-mu">Registros marcados como &quot;exemplo&quot; são fictícios, para demonstração.</p>
          )}
        </>
      )}

      <DetalheRegistro r={sel} onFechar={fechar} onMudou={recarregar} />
    </div>
  );
}

function Kpi({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="rounded-xl bg-pn p-[14px]">
      <div className="font-semi font-bold leading-none text-[clamp(24px,7vw,36px)]">{valor}</div>
      <div className="mt-1 text-sm text-mu">{rotulo}</div>
    </div>
  );
}
