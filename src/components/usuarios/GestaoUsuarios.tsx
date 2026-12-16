"use client";

import { useCallback, useEffect, useState } from "react";
import type { Funcao } from "@prisma/client";
import { api } from "@/lib/api";
import { NOME_FUNCAO } from "@/lib/abas";
import { NovoUsuario } from "./NovoUsuario";

export type Usuario = { id: string; nome: string; usuario: string; funcao: Funcao; ativo: boolean };

export function GestaoUsuarios({ meuId }: { meuId: string }) {
  const [lista, setLista] = useState<Usuario[] | null>(null);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const carregar = useCallback(async () => {
    try {
      setLista(await api<Usuario[]>("/api/usuarios"));
    } catch (e) {
      setErro((e as Error).message);
    }
  }, []);
  useEffect(() => {
    carregar();
  }, [carregar]);

  async function alterar(u: Usuario, dados: Partial<Usuario> & { senha?: string }, msg: string) {
    setErro("");
    try {
      await api(`/api/usuarios/${u.id}`, { method: "PATCH", body: dados });
      setAviso(msg);
      carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  function trocarSenha(u: Usuario) {
    const senha = window.prompt(`Nova senha para ${u.nome} (mínimo 8 caracteres):`);
    if (senha) alterar(u, { senha }, `Senha de ${u.nome} trocada. Passe a nova senha para a pessoa.`);
  }

  return (
    <div className="miolo max-w-[700px]">
      <h2 className="mb-1 text-[26px]">Usuários</h2>
      <p className="m-0 text-sm text-mu">
        Só o administrador cria contas. Quem sai da empresa é desativado, não apagado: o nome continua no histórico.
      </p>

      <NovoUsuario
        onCriado={(u) => {
          setAviso(`${u.nome} pode entrar com o usuário "${u.usuario}".`);
          carregar();
        }}
      />

      {aviso && <p className="mt-4 rounded-xl bg-okb p-3 font-semibold text-okt">{aviso}</p>}
      <p className="erro" role="alert">{erro}</p>

      <h3 className="mb-2 mt-6 text-[19px]">Equipe cadastrada</h3>
      {!lista ? (
        <p className="text-mu">Carregando…</p>
      ) : (
        <ul className="m-0 list-none p-0">
          {lista.map((u) => (
            <li key={u.id} className="flex flex-wrap items-center gap-3 border-b border-ln py-3">
              <div className="min-w-[160px] flex-1">
                <b className="block font-semibold">
                  {u.nome} {u.id === meuId && <span className="tag">você</span>}
                </b>
                <span className="block text-sm text-mu">{u.usuario}</span>
              </div>
              <select
                className="campo w-auto"
                value={u.funcao}
                disabled={u.id === meuId}
                aria-label={`Função de ${u.nome}`}
                onChange={(e) => alterar(u, { funcao: e.target.value as Funcao }, `${u.nome} agora é ${NOME_FUNCAO[e.target.value as Funcao]}.`)}
              >
                {(Object.keys(NOME_FUNCAO) as Funcao[]).map((f) => (
                  <option key={f} value={f}>
                    {NOME_FUNCAO[f]}
                  </option>
                ))}
              </select>
              {!u.ativo && <span className="tag tag-p">Desativado</span>}
              <button className="btn btn-g min-h-[44px]" onClick={() => trocarSenha(u)}>
                Trocar senha
              </button>
              {u.id !== meuId && (
                <button
                  className={`btn min-h-[44px] ${u.ativo ? "btn-r" : "btn-g"}`}
                  onClick={() => alterar(u, { ativo: !u.ativo }, u.ativo ? `${u.nome} não consegue mais entrar.` : `${u.nome} pode entrar de novo.`)}
                >
                  {u.ativo ? "Desativar" : "Reativar"}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
