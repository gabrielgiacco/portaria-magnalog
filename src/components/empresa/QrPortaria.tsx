"use client";

import Link from "next/link";
import { QrCode, linkEquipe, linkMotorista } from "@/components/ui/QrCode";
import { useToast } from "@/components/ui/Toast";
import { useMontado } from "./util";

const TAMANHO = 180;

async function copiar(link: string, avisar: (s: string) => void) {
  try {
    await navigator.clipboard.writeText(link);
    avisar("Link copiado.");
  } catch {
    avisar("Não foi possível copiar. Selecione o link e copie.");
  }
}

function CartaoQr({
  texto,
  qr,
  pronto,
  onCopiar,
  children,
}: {
  texto: string;
  qr: string;
  pronto: boolean;
  onCopiar: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border-[1.5px] border-ln p-5 text-center">
      <p className="text-mu">{texto}</p>
      {pronto ? (
        <QrCode texto={qr} tamanho={TAMANHO} />
      ) : (
        <div style={{ width: TAMANHO + 24, height: TAMANHO + 24 }} />
      )}
      <button type="button" className="btn btn-g" onClick={onCopiar} disabled={!pronto}>
        Copiar link
      </button>
      {children}
    </div>
  );
}

/** Cartoes com os QR da portaria (equipe) e do motorista. */
export function QrPortaria() {
  const pronto = useMontado();
  const avisar = useToast();
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,270px),1fr))] gap-4">
      <CartaoQr
        texto="Portaria e escritório: entrar, registrar, liberar e editar."
        qr={pronto ? linkEquipe() : ""}
        pronto={pronto}
        onCopiar={() => copiar(linkEquipe(), avisar)}
      />
      <CartaoQr
        texto="Só consulta: comprovante, liberação e regras. Cole na guarita."
        qr={pronto ? linkMotorista() : ""}
        pronto={pronto}
        onCopiar={() => copiar(linkMotorista(), avisar)}
      >
        <Link href="/placa" className="btn">
          Imprimir placa para a parede
        </Link>
      </CartaoQr>
    </div>
  );
}
