"use client";

import { useState } from "react";
import type { Funcao } from "@prisma/client";
import { api } from "@/lib/api";
import { NOME_FUNCAO } from "@/lib/abas";
type Criado = { nome: string; usuario: string };

/** Admin cria a conta ja aprovada na empresa dele (sem passar por Pedidos). */
export function NovoUsuario({ vagaAdmin, onCriado }: { vagaAdmin: boolean; onCriado: (u: Criado) => void }) {
  const [funcao, setFuncao] = useState<Funcao | "">("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function criar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    if (!funcao) return setErro("Escolha a função.");
    setErro("");
    setEnviando(true);
    try {
      const u = await api<Criado>("/api/usuarios", {
        body: { nome: f.get("nome"), usuario: f.get("usuario"), senha: f.get("senha"), funcao },
      });
      form.reset();
      setFuncao("");
      onCriado(u);
    } catch (x) {
      setErro((x as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={criar} className="grid gap-3" noValidate>
      <label>
        <span className="rotulo">Nome</span>
        <input name="nome" className="campo" autoComplete="off" />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          <span className="rotulo">Usuário</span>
          <input name="usuario" className="campo" autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="ex.: joao.portaria" />
        </label>
        <label>
          <span className="rotulo">Senha inicial</span>
          <input name="senha" type="text" className="campo" autoComplete="off" placeholder="mínimo 8 caracteres" />
        </label>
      </div>
      <div>
        <span className="rotulo">Função</span>
        <div className="flex flex-wrap gap-[6px]">
          {(Object.keys(NOME_FUNCAO) as Funcao[]).map((k) => (
            <button
              key={k}
              type="button"
              disabled={k === "ADMIN" && !vagaAdmin}
              aria-pressed={funcao === k}
              onClick={() => setFuncao(k)}
              className={`min-h-[44px] flex-auto rounded-full border-[1.5px] px-[14px] py-2 font-semibold ${
                funcao === k ? "border-ink bg-ink text-bg" : "border-ln bg-bg"
              }`}
            >
              {NOME_FUNCAO[k]}
            </button>
          ))}
        </div>
        <small className="mt-1 block text-[13px] text-mu">
          Portaria registra entradas e saídas. Escritório libera a saída e cuida das regras. Administrador faz tudo e aprova contas (até 2 por empresa).
        </small>
      </div>
      <button className="btn w-full" disabled={enviando}>
        {enviando ? "Aguarde…" : "Criar conta"}
      </button>
      <p className="erro" role="alert">{erro}</p>
    </form>
  );
}
