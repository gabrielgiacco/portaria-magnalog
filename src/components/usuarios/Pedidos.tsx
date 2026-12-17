"use client";

import { api } from "@/lib/api";
import { NOME_FUNCAO } from "@/lib/abas";
import { fD } from "@/lib/formato";
import type { PedidoAcesso } from "@/lib/usuarios";

type Agir = (fazer: () => Promise<unknown>, msg: string) => Promise<void>;

/** Quem criou conta (ou voltou de ferias) e pediu acesso a esta empresa. */
export function Pedidos({ pedidos, agir }: { pedidos: PedidoAcesso[]; agir: Agir }) {
  const decidir = (p: PedidoAcesso, aprovar: boolean) =>
    agir(
      () => api("/api/usuarios/pedidos", { body: { vinculoId: p.vinculoId, aprovar } }),
      aprovar ? `${p.nome} já pode entrar.` : `Pedido de ${p.nome} recusado.`,
    );

  return (
    <section className="mt-5">
      <h3 className="mb-1 text-[19px]">
        Pedidos de acesso {pedidos.length > 0 && <span className="tag tag-p">{pedidos.length}</span>}
      </h3>
      {!pedidos.length ? (
        <p className="m-0 text-sm text-mu">Nenhum pedido esperando.</p>
      ) : (
        <ul className="m-0 grid list-none gap-2 p-0">
          {pedidos.map((p) => (
            <li key={p.vinculoId} className="flex flex-wrap items-center gap-3 rounded-2xl border-[1.5px] border-orb bg-pn p-3">
              <div className="min-w-[160px] flex-1">
                <b className="block">{p.nome}</b>
                <span className="text-sm text-mu">
                  {p.usuario} · {NOME_FUNCAO[p.funcao]} · pediu em {fD(p.pedidoEm)}
                </span>
              </div>
              <button type="button" className="btn btn-k min-h-[44px]" onClick={() => decidir(p, true)}>
                Aprovar
              </button>
              <button type="button" className="btn btn-g min-h-[44px]" onClick={() => decidir(p, false)}>
                Recusar
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
