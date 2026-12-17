"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { MAX_ADMINS } from "@/lib/acesso";
import { NOME_FUNCAO } from "@/lib/abas";
import { fD } from "@/lib/formato";
import type { EmpresaAtiva, RespostaPlataforma } from "@/lib/usuarios";

/**
 * Tela do dono da plataforma: aprova empresas novas e, em ultimo caso, escolhe
 * o administrador de uma empresa. Mostra so nomes; os dados de cada empresa
 * continuam so com ela.
 */
export function Plataforma() {
  const [dados, setDados] = useState<RespostaPlataforma | null>(null);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const carregar = useCallback(async () => {
    try {
      setDados(await api<RespostaPlataforma>("/api/plataforma"));
    } catch (e) {
      setErro((e as Error).message);
    }
  }, []);
  useEffect(() => {
    carregar();
  }, [carregar]);

  async function agir(body: object, msg: string) {
    setErro("");
    setAviso("");
    try {
      await api("/api/plataforma", { body });
      setAviso(msg);
      await carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  return (
    <div className="miolo max-w-[760px]">
      <h2 className="mb-1 text-[26px]">Plataforma</h2>
      <p className="m-0 text-sm text-mu">
        Aqui você só autoriza empresas e, se os administradores de uma empresa saírem, escolhe o novo. Os dados de cada empresa ficam só com ela.
      </p>
      {aviso && <p className="mt-4 rounded-xl bg-okb p-3 font-semibold text-okt" role="status">{aviso}</p>}
      <p className="erro" role="alert">{erro}</p>

      {!dados ? (
        !erro && <p className="text-mu">Carregando…</p>
      ) : (
        <>
          <section className="mt-4">
            <h3 className="mb-1 text-[19px]">Empresas pedidas</h3>
            {!dados.pedidas.length && <p className="m-0 text-sm text-mu">Nenhum pedido esperando.</p>}
            <ul className="m-0 grid list-none gap-2 p-0">
              {dados.pedidas.map((e) => (
                <li key={e.id} className="flex flex-wrap items-center gap-3 rounded-2xl border-[1.5px] border-orb bg-pn p-3">
                  <div className="min-w-[180px] flex-1">
                    <b className="block">{e.nome}</b>
                    <span className="text-sm text-mu">
                      Pedida em {fD(e.pedidaEm)}
                      {e.quem ? ` por ${e.quem.nome} (${e.quem.usuario}), que vira o administrador` : ""}
                    </span>
                  </div>
                  <button type="button" className="btn btn-k min-h-[44px]" onClick={() => agir({ acao: "aprovar", empresaId: e.id }, `${e.nome} aprovada.`)}>
                    Aprovar
                  </button>
                  <button
                    type="button"
                    className="btn btn-g min-h-[44px]"
                    onClick={() => window.confirm(`Recusar o pedido de ${e.nome}?`) && agir({ acao: "recusar", empresaId: e.id }, `Pedido de ${e.nome} recusado.`)}
                  >
                    Recusar
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6">
            <h3 className="mb-1 text-[19px]">Empresas na portaria</h3>
            <p className="m-0 text-sm text-mu">Use só se a empresa ficar sem administrador. Cada empresa tem até {MAX_ADMINS}.</p>
            {dados.ativas.map((e) => (
              <EmpresaCard key={e.id} e={e} agir={agir} />
            ))}
          </section>
        </>
      )}
    </div>
  );
}

function EmpresaCard({ e, agir }: { e: EmpresaAtiva; agir: (body: object, msg: string) => void }) {
  const admins = e.pessoas.filter((p) => p.funcao === "ADMIN").length;
  return (
    <details className="mt-2 rounded-2xl border border-ln">
      <summary className="cursor-pointer px-4 py-3">
        <b>{e.nome}</b> <span className="text-sm text-mu">· {admins} {admins === 1 ? "administrador" : "administradores"}</span>
      </summary>
      <ul className="m-0 list-none px-4 pb-3">
        {!e.pessoas.length && <li className="text-sm text-mu">Ninguém do escritório com acesso.</li>}
        {e.pessoas.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-3 border-t border-ln py-2">
            <span className="flex-1">
              {p.nome} <span className="text-sm text-mu">· {NOME_FUNCAO[p.funcao]}</span>
            </span>
            {p.funcao === "ADMIN" ? (
              admins > 1 && (
                <button
                  type="button"
                  className="btn btn-g min-h-[40px]"
                  onClick={() => agir({ acao: "tirarAdmin", empresaId: e.id, usuarioId: p.id }, `${p.nome} não é mais administrador.`)}
                >
                  Tirar administrador
                </button>
              )
            ) : (
              admins < MAX_ADMINS && (
                <button
                  type="button"
                  className="btn btn-k min-h-[40px]"
                  onClick={() => agir({ acao: "tornarAdmin", empresaId: e.id, usuarioId: p.id }, `${p.nome} agora é administrador da ${e.nome}.`)}
                >
                  Tornar administrador
                </button>
              )
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}
