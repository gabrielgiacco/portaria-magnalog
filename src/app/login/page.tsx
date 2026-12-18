"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { CampoSenha } from "@/components/CampoSenha";
import { api } from "@/lib/api";

// Codigo do authorize() para o porteiro parado ha 30 dias
const PARADA = "PARADA";

export default function LoginPage() {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [parada, setParada] = useState(false);
  const [aviso, setAviso] = useState("");
  const form = useRef<HTMLFormElement>(null);

  const credenciais = () => {
    const f = new FormData(form.current!);
    return { usuario: String(f.get("usuario") || "").trim(), senha: String(f.get("senha") || "") };
  };

  async function pedirDeNovo() {
    setEnviando(true);
    try {
      await api("/api/cadastro/reativar", { body: credenciais() });
      setParada(false);
      setErro("");
      setAviso("Pedido enviado. Assim que o administrador aprovar, você entra de novo.");
    } catch (x) {
      setErro((x as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  async function entrar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { usuario, senha } = credenciais();
    if (!usuario || !senha) return setErro("Preencha usuário e senha.");
    setErro("");
    setAviso("");
    setParada(false);
    setEnviando(true);
    const r = await signIn("credentials", { usuario, senha, redirect: false });
    setEnviando(false);
    if (!r || r.error) {
      // NextAuth devolve "CredentialsSignin" para usuario/senha errados; os
      // outros textos (bloqueio, conta desativada) vem do authorize()
      if (r?.error === PARADA) {
        setParada(true);
        return;
      }
      // "undefined" = erro do servidor sem texto: nunca mostrar isso cru
      setErro(
        !r?.error || r.error === "CredentialsSignin"
          ? "Usuário ou senha incorretos."
          : r.error === "undefined"
            ? "Não foi possível entrar agora. Tente de novo em instantes."
            : r.error,
      );
      return;
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <main>
      <div className="faixa">
        <div className="mx-auto grid max-w-[980px] items-center gap-x-8 gap-y-5 py-[clamp(30px,6vw,60px)] pb-[clamp(40px,7vw,72px)] sm:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h1 className="text-[clamp(36px,8vw,52px)]">Portaria AMG</h1>
            <p className="mt-3 max-w-[32em] text-[17px] text-[#dfe7ff]">
              Entrada e saída de caminhões registradas no celular, liberação de saída pelo escritório e comprovante para o motorista.
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- icone fixo do app */}
          <img src="/icons/icone.svg" alt="" className="h-[clamp(84px,18vw,128px)] w-[clamp(84px,18vw,128px)] justify-self-start rounded-[26%] shadow-[0_8px_24px_rgba(0,0,0,.3)] sm:justify-self-end" />
        </div>
      </div>
      <div className="relative mx-auto -mt-[26px] max-w-[560px] px-[max(4vw,16px)] pb-12">
        <div className="rounded-2xl bg-bg p-5 shadow-[0_6px_24px_rgba(10,20,50,.16)]">
          <form ref={form} onSubmit={entrar} className="grid gap-3" noValidate>
            <label>
              <span className="rotulo">Usuário</span>
              <input name="usuario" className="campo" autoComplete="username" autoCapitalize="none" spellCheck={false} />
            </label>
            <label>
              <span className="rotulo">Senha</span>
              <CampoSenha name="senha" autoComplete="current-password" />
            </label>
            <button className="btn w-full" disabled={enviando}>
              {enviando ? "Aguarde…" : "Entrar"}
            </button>
            <p className="erro" role="alert">{erro}</p>
          </form>
          {parada && (
            <div className="mt-2 rounded-xl border border-orb bg-orb p-3" role="alert">
              <p className="m-0 font-semibold">Sua conta ficou mais de 30 dias sem registrar entradas ou saídas.</p>
              <p className="mb-3 mt-1 text-sm">Se você voltou (férias, folga), peça a liberação de novo ao administrador.</p>
              <button type="button" className="btn btn-o w-full" onClick={pedirDeNovo} disabled={enviando}>
                Pedir liberação de novo
              </button>
            </div>
          )}
          {aviso && <p className="mt-2 font-semibold text-okt" role="status">{aviso}</p>}
          <p className="mt-2 text-sm text-mu">
            Não tem conta? <Link href="/cadastro" className="font-semibold text-blt underline">Criar conta</Link>
          </p>
        </div>
        <p className="mt-6 text-center text-sm text-mu">
          É motorista? <a href="/motorista" className="font-semibold text-blt underline">Veja seu comprovante</a>
        </p>
      </div>
    </main>
  );
}
