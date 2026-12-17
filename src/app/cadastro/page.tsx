import Link from "next/link";
import { FormCadastro } from "@/components/cadastro/FormCadastro";

export const metadata = { title: "Criar conta · Portaria AMG" };

export default function CadastroPage() {
  return (
    <main>
      <div className="faixa">
        <div className="mx-auto max-w-[980px] py-[clamp(26px,5vw,48px)] pb-[clamp(40px,7vw,64px)]">
          <h1 className="text-[clamp(32px,7vw,46px)]">Criar conta</h1>
          <p className="mt-2 max-w-[32em] text-[17px] text-[#dfe7ff]">
            Sua conta só entra depois que o administrador da empresa aprovar.
          </p>
        </div>
      </div>
      <div className="relative mx-auto -mt-[26px] max-w-[560px] px-[max(4vw,16px)] pb-12">
        <div className="rounded-2xl bg-bg p-5 shadow-[0_6px_24px_rgba(10,20,50,.16)]">
          <FormCadastro />
        </div>
        <p className="mt-6 text-center text-sm text-mu">
          Já tem conta? <Link href="/login" className="font-semibold text-blt underline">Entrar</Link>
        </p>
      </div>
    </main>
  );
}
