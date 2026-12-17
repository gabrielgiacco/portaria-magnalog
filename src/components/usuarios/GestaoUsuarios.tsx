"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { MAX_ADMINS } from "@/lib/acesso";
import type { MembroEquipe, RespostaEquipe } from "@/lib/usuarios";
import { NovoUsuario } from "./NovoUsuario";
import { Pedidos } from "./Pedidos";
import { LinhaMembro } from "./LinhaMembro";

const GRUPOS: { titulo: string; filtro: (m: MembroEquipe) => boolean }[] = [
  { titulo: "Administradores", filtro: (m) => m.funcao === "ADMIN" },
  { titulo: "Escritório", filtro: (m) => m.funcao === "ESCRITORIO" },
  { titulo: "Portaria", filtro: (m) => m.funcao === "PORTARIA" },
];

/**
 * Aba Usuarios do admin: pedidos de acesso, a equipe da empresa e conta nova.
 * Ate 2 administradores; o outro admin so sai por pedido de 7 dias.
 */
export function GestaoUsuarios({ meuId }: { meuId: string }) {
  const [dados, setDados] = useState<RespostaEquipe | null>(null);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const carregar = useCallback(async () => {
    try {
      setDados(await api<RespostaEquipe>("/api/usuarios"));
    } catch (e) {
      setErro((e as Error).message);
    }
  }, []);
  useEffect(() => {
    carregar();
  }, [carregar]);

  /** Chamada de acao com aviso de sucesso; recarrega a lista. */
  const agir = useCallback(
    async (fazer: () => Promise<unknown>, msg: string) => {
      setErro("");
      setAviso("");
      try {
        await fazer();
        setAviso(msg);
        await carregar();
      } catch (e) {
        setErro((e as Error).message);
      }
    },
    [carregar],
  );

  const admins = dados?.admins ?? 0;

  return (
    <div className="miolo max-w-[760px]">
      <h2 className="mb-1 text-[26px]">Usuários</h2>
      <p className="m-0 text-sm text-mu">
        Quem cria conta pela tela de login aparece em Pedidos para você aprovar. A empresa tem até {MAX_ADMINS} administradores.
      </p>

      {aviso && <p className="mt-4 rounded-xl bg-okb p-3 font-semibold text-okt" role="status">{aviso}</p>}
      <p className="erro" role="alert">{erro}</p>

      {!dados ? (
        !erro && <p className="text-mu">Carregando…</p>
      ) : (
        <>
          <Pedidos pedidos={dados.pedidos} agir={agir} />

          {GRUPOS.map((g) => {
            const membros = dados.equipe.filter(g.filtro);
            if (!membros.length) return null;
            return (
              <section key={g.titulo} className="mt-6">
                <h3 className="mb-1 text-[19px]">
                  {g.titulo} <span className="text-mu">({membros.length})</span>
                </h3>
                <ul className="m-0 list-none p-0">
                  {membros.map((m) => (
                    <LinhaMembro key={m.id} m={m} meuId={meuId} admins={admins} agir={agir} />
                  ))}
                </ul>
              </section>
            );
          })}

          <details className="mt-6 rounded-2xl border border-ln">
            <summary className="cursor-pointer px-4 py-3 font-semibold">Criar conta para alguém</summary>
            <div className="px-4 pb-4">
              <NovoUsuario
                vagaAdmin={admins < MAX_ADMINS}
                onCriado={(u) => {
                  setAviso(`${u.nome} pode entrar com o usuário "${u.usuario}".`);
                  carregar();
                }}
              />
            </div>
          </details>
        </>
      )}
    </div>
  );
}
