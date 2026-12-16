"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import type { ConsultaMotorista } from "@/lib/registro-tipos";
import { ComprovanteView } from "./ComprovanteView";
import { FormConsulta } from "./FormConsulta";
import { type Credencial, apagarCredencial, consultar, guardarCredencial, lerCredencial } from "./credencial";

const VAZIA: Credencial = { cpf: "", placa: "" };

type Tela =
  | { tipo: "iniciando" }
  | { tipo: "carregando" }
  | { tipo: "entrar"; inicial: Credencial; erro: string }
  | { tipo: "ver"; cred: Credencial; dados: ConsultaMotorista };

/** Decide entre o formulario de entrada e o comprovante, conforme o aparelho ja conhece o motorista. */
export function MotoristaApp() {
  const toast = useToast();
  const [tela, setTela] = useState<Tela>({ tipo: "iniciando" });
  const [enviando, setEnviando] = useState(false);
  const [atualizando, setAtualizando] = useState(false);

  // Abre direto o comprovante salvo; se falhar, mostra o formulario com o erro.
  useEffect(() => {
    const salvo = lerCredencial();
    if (!salvo) {
      setTela({ tipo: "entrar", inicial: VAZIA, erro: "" });
      return;
    }
    setTela({ tipo: "carregando" });
    consultar(salvo).then(
      (dados) => setTela({ tipo: "ver", cred: salvo, dados }),
      (e: Error) => setTela({ tipo: "entrar", inicial: salvo, erro: e.message }),
    );
  }, []);

  async function entrar(cred: Credencial) {
    setEnviando(true);
    try {
      const dados = await consultar(cred);
      guardarCredencial(cred);
      setTela({ tipo: "ver", cred, dados });
    } catch (e) {
      setTela({ tipo: "entrar", inicial: cred, erro: (e as Error).message });
    } finally {
      setEnviando(false);
    }
  }

  async function atualizar(cred: Credencial) {
    setAtualizando(true);
    try {
      const dados = await consultar(cred);
      setTela({ tipo: "ver", cred, dados });
      toast("Atualizado.");
    } catch {
      toast("Sem conexão agora.");
    } finally {
      setAtualizando(false);
    }
  }

  function sair() {
    apagarCredencial();
    setTela({ tipo: "entrar", inicial: VAZIA, erro: "" });
  }

  if (tela.tipo === "iniciando") return <main />;

  if (tela.tipo === "carregando") {
    return <p className="mx-auto max-w-[640px] px-[max(4vw,16px)] py-10 text-mu">Carregando…</p>;
  }

  if (tela.tipo === "entrar") {
    return <FormConsulta inicial={tela.inicial} erro={tela.erro} enviando={enviando} onEnviar={entrar} />;
  }

  return (
    <ComprovanteView
      cred={tela.cred}
      dados={tela.dados}
      atualizando={atualizando}
      onAtualizar={() => atualizar(tela.cred)}
      onSair={sair}
      onDados={(dados) => setTela({ tipo: "ver", cred: tela.cred, dados })}
    />
  );
}
