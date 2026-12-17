"use client";

import { Placa } from "@/components/Placa";
import { QrCode, linkMotorista } from "@/components/ui/QrCode";
import { FotosRegistro } from "@/components/fotos/FotosRegistro";
import { fT } from "@/lib/formato";
import type { RegistroDTO } from "@/lib/registro-tipos";

/** Conteudo da folha que aparece depois de registrar a entrada. */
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
  return (
    <div className="grid gap-4 text-center">
      <h2 className="text-[24px]">Entrada registrada às {fT(r.entrada)}</h2>
      <div className="flex justify-center">
        <Placa placa={r.placa} tamanho="l" />
      </div>
      <p className="text-mu">
        {r.motorista.toUpperCase()} · Doca {r.doca || "—"}
        {exigeLiberacao && " A saída fica aguardando a liberação do escritório."}
      </p>
      <p>Mostre o QR ao motorista: com CPF e placa ele vê o comprovante e as regras.</p>
      <div className="flex justify-center">
        <QrCode texto={linkMotorista()} />
      </div>
      <FotosRegistro registroId={r.id} />
      <div className="grid grid-cols-2 gap-3">
        <button type="button" className="btn btn-o" onClick={onNova}>
          Nova entrada
        </button>
        <button type="button" className="btn btn-g" onClick={onVer}>
          Ver pátio
        </button>
      </div>
    </div>
  );
}
