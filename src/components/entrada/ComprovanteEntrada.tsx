"use client";

import { useState } from "react";
import { Placa } from "@/components/Placa";
import { QrCode, linkMotorista } from "@/components/ui/QrCode";
import { FotosRegistro } from "@/components/fotos/FotosRegistro";
import { NOME_OPERACAO } from "@/lib/registro-tipos";
import type { RegistroDTO } from "@/lib/registro-tipos";

/** Parte de baixo da janela de entrada depois de registrar: confirmacao, fotos e QR. */
export function ComprovanteEntrada({
  registro: r,
  exigeLiberacao,
  onNova,
  onVer,
}: {
  registro: RegistroDTO;
  exigeLiberacao: boolean;
  onNova: () => void;
  onVer: () => void;
}) {
  const [qr, setQr] = useState(false);
  const local = [r.operacao && NOME_OPERACAO[r.operacao], r.doca && `Doca ${r.doca}`].filter(Boolean).join(" · ");
  return (
    <>
      <div className="grid min-h-0 flex-1 content-start gap-3 overflow-y-auto px-4 py-3">
        <div className="flex items-center gap-3 rounded-[12px] bg-okb p-3 text-okt">
          <Placa placa={r.placa} tamanho="s" />
          <div className="min-w-0">
            <b className="block text-[17px]">✓ No pátio</b>
            <span className="text-sm">
              {r.motorista}
              {local && ` · ${local}`}
              {exigeLiberacao && " · aguardando liberação do escritório"}
            </span>
          </div>
        </div>

        <FotosRegistro registroId={r.id} />

        <button type="button" className="btn btn-g" aria-expanded={qr} onClick={() => setQr((v) => !v)}>
          {qr ? "Esconder QR do motorista" : "Mostrar QR para o motorista"}
        </button>
        {qr && (
          <div className="grid justify-items-center gap-2 text-center">
            <p className="text-sm text-mu">Com CPF e placa ele vê o comprovante e as regras.</p>
            <QrCode texto={linkMotorista()} />
          </div>
        )}
      </div>
      <footer className="grid flex-none grid-cols-2 gap-2 border-t border-ln px-4 pb-4 pt-3">
        <button type="button" className="btn btn-g" onClick={onVer}>
          Ver no pátio
        </button>
        <button type="button" className="btn btn-o" onClick={onNova}>
          ＋ Nova entrada
        </button>
      </footer>
    </>
  );
}
