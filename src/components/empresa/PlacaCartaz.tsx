"use client";

import Link from "next/link";
import { QrCode, linkMotorista } from "@/components/ui/QrCode";
import { useMontado } from "./util";

/** Cartaz para imprimir e colar na parede: o QR da consulta do motorista. */
export function PlacaCartaz({ nome }: { nome: string }) {
  const montado = useMontado();
  return (
    <main className="min-h-screen bg-white text-[#0e1626]">
      <div className="mx-auto grid max-w-[560px] justify-items-center gap-[18px] px-6 py-10 text-center">
        <p className="text-sm uppercase tracking-[.12em] text-[#1b3f94]">{nome} · PORTARIA</p>
        <h1 className="text-[44px]">Motorista, consulte aqui</h1>
        <p className="text-[19px]">Entrada, liberação de saída e regras do pátio</p>
        <div className="rounded-2xl border-[3px] border-[#0e1626] p-[14px]">
          {montado ? <QrCode texto={linkMotorista()} tamanho={300} /> : <div style={{ width: 324, height: 324 }} />}
        </div>
        <ol className="w-full list-decimal space-y-2 pl-6 text-left text-[20px]">
          <li>Aponte a câmera do celular para o código.</li>
          <li>Digite seu CPF e a placa do caminhão.</li>
          <li>Veja seu comprovante, se a saída já foi liberada e as regras.</li>
        </ol>
        <p className="text-[#556075]">Você só consulta. Quem registra é a portaria.</p>
        <div className="flex flex-wrap justify-center gap-3 print:hidden">
          <button type="button" className="btn btn-o" onClick={() => window.print()}>
            Imprimir
          </button>
          <Link href="/empresa" className="btn btn-g">
            Voltar
          </Link>
        </div>
        <p className="text-sm text-[#556075] print:hidden">
          Se a janela de impressão não abrir, use Imprimir no menu do navegador ou tire um print desta tela.
        </p>
      </div>
    </main>
  );
}
