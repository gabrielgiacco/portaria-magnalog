"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Placa } from "@/components/Placa";
import { CampoSenha } from "@/components/CampoSenha";

export default function LoginPage() {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function entrar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const usuario = String(f.get("usuario") || "").trim();
    const senha = String(f.get("senha") || "");
    if (!usuario || !senha) return setErro("Preencha usuário e senha.");
    setErro("");
    setEnviando(true);
    const r = await signIn("credentials", { usuario, senha, redirect: false });
    setEnviando(false);
    if (!r || r.error) {
      // NextAuth devolve "CredentialsSignin" para usuario/senha errados; os
      // outros textos (bloqueio, conta desativada) vem do authorize()
      setErro(!r?.error || r.error === "CredentialsSignin" ? "Usuário ou senha incorretos." : r.error);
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
            <h1 className="text-[clamp(36px,8vw,52px)]">Portaria Magnalog</h1>
            <p className="mt-3 max-w-[32em] text-[17px] text-[#dfe7ff]">
              Entrada e saída de caminhões registradas no celular, liberação de saída pelo escritório e comprovante para o motorista.
            </p>
          </div>
          <Placa placa="ENTRADA" tamanho="l" className="-rotate-3 justify-self-start" />
        </div>
      </div>
      <div className="relative mx-auto -mt-[26px] max-w-[560px] px-[max(4vw,16px)] pb-12">
        <div className="rounded-2xl bg-bg p-5 shadow-[0_6px_24px_rgba(10,20,50,.16)]">
          <form onSubmit={entrar} className="grid gap-3" noValidate>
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
          <p className="mt-2 text-sm text-mu">Conta nova é criada pelo administrador.</p>
        </div>
        <p className="mt-6 text-center text-sm text-mu">
          É motorista? <a href="/motorista" className="font-semibold text-blt underline">Veja seu comprovante</a>
        </p>
      </div>
    </main>
  );
}
