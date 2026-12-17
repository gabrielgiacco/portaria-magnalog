"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CampoSenha } from "@/components/CampoSenha";
import { Segmentado } from "@/components/ui/Segmentado";
import { api } from "@/lib/api";

type Tipo = "ESCRITORIO" | "PORTARIA";
type EmpresaOpcao = { id: string; nome: string };
const NOVA = "__nova__";

/**
 * "Criar conta": a pessoa escolhe se e do escritorio (uma empresa, ou pede
 * uma empresa nova) ou da portaria (marca as empresas que atende). A conta so
 * entra depois que o admin de cada empresa aprova.
 */
export function FormCadastro() {
  const [empresas, setEmpresas] = useState<EmpresaOpcao[] | null>(null);
  const [tipo, setTipo] = useState<Tipo | "">("");
  const [marcadas, setMarcadas] = useState<string[]>([]);
  const [escolhida, setEscolhida] = useState("");
  const [empresaNova, setEmpresaNova] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [feito, setFeito] = useState<null | { empresaNova: boolean }>(null);

  useEffect(() => {
    api<EmpresaOpcao[]>("/api/cadastro")
      .then(setEmpresas)
      .catch((x) => setErro((x as Error).message));
  }, []);

  const marcar = (id: string) => setMarcadas((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (!tipo) return setErro("Escolha se você é do escritório ou da portaria.");
    const nova = tipo === "ESCRITORIO" && escolhida === NOVA;
    setErro("");
    setEnviando(true);
    try {
      const r = await api<{ empresaNova: boolean }>("/api/cadastro", {
        body: {
          nome: f.get("nome"),
          usuario: f.get("usuario"),
          senha: f.get("senha"),
          tipo,
          empresas: tipo === "PORTARIA" ? marcadas : nova || !escolhida ? [] : [escolhida],
          empresaNova: nova ? empresaNova : "",
        },
      });
      setFeito(r);
    } catch (x) {
      setErro((x as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  if (feito) {
    return (
      <div className="grid gap-3">
        <h2 className="text-[24px]">Pedido enviado</h2>
        <p>
          {feito.empresaNova
            ? "Sua empresa vai ser conferida. Quando for aprovada, você entra como administrador dela com o usuário e a senha que criou."
            : "Assim que o administrador da empresa aprovar, você entra com o usuário e a senha que criou."}
        </p>
        <Link href="/login" className="btn w-full">
          Voltar ao login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="grid gap-3" noValidate>
      <label>
        <span className="rotulo">Nome completo</span>
        <input name="nome" className="campo" autoComplete="name" />
      </label>
      <label>
        <span className="rotulo">Usuário (para entrar)</span>
        <input name="usuario" className="campo" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="ex.: joao.silva" />
      </label>
      <label>
        <span className="rotulo">Senha (mínimo 8 caracteres)</span>
        <CampoSenha name="senha" autoComplete="new-password" />
      </label>

      <div>
        <span className="rotulo">Você trabalha no</span>
        <Segmentado
          rotulo="Você trabalha no"
          opcoes={[
            { valor: "ESCRITORIO", rotulo: "Escritório" },
            { valor: "PORTARIA", rotulo: "Portaria" },
          ]}
          valor={tipo}
          onChange={(t) => setTipo(t)}
        />
      </div>

      {tipo === "PORTARIA" && (
        <fieldset className="grid gap-2">
          <legend className="rotulo">Empresas que você atende</legend>
          {!empresas && <p className="text-mu">Carregando…</p>}
          {empresas?.map((e) => (
            <label key={e.id} className="flex min-h-[44px] items-center gap-3 rounded-xl border-[1.5px] border-ln px-3">
              <input type="checkbox" className="h-5 w-5" checked={marcadas.includes(e.id)} onChange={() => marcar(e.id)} />
              {e.nome}
            </label>
          ))}
          <p className="text-sm text-mu">Cada empresa marcada precisa ser aprovada pelo administrador dela.</p>
        </fieldset>
      )}

      {tipo === "ESCRITORIO" && (
        <fieldset className="grid gap-2">
          <legend className="rotulo">Sua empresa</legend>
          {!empresas && <p className="text-mu">Carregando…</p>}
          {[...(empresas ?? []), { id: NOVA, nome: "Minha empresa não está na lista" }].map((e) => (
            <label key={e.id} className="flex min-h-[44px] items-center gap-3 rounded-xl border-[1.5px] border-ln px-3">
              <input type="radio" name="empresa" className="h-5 w-5" checked={escolhida === e.id} onChange={() => setEscolhida(e.id)} />
              {e.nome}
            </label>
          ))}
          {escolhida === NOVA && (
            <label>
              <span className="rotulo">Nome da empresa</span>
              <input className="campo" value={empresaNova} onChange={(e) => setEmpresaNova(e.target.value)} maxLength={60} />
              <span className="mt-1 block text-sm text-mu">
                O pedido passa por conferência. Aprovado, você vira o administrador dela e aprova quem pedir acesso.
              </span>
            </label>
          )}
        </fieldset>
      )}

      <button className="btn w-full" disabled={enviando}>
        {enviando ? "Aguarde…" : "Criar conta"}
      </button>
      <p className="erro" role="alert">{erro}</p>
    </form>
  );
}
