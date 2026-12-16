"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

/** QR code de um link. Fundo sempre branco para a camera ler, inclusive no tema escuro. */
export function QrCode({ texto, tamanho = 180 }: { texto: string; tamanho?: number }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    QRCode.toDataURL(texto, { width: tamanho * 2, margin: 1, color: { dark: "#0e1626", light: "#ffffff" } })
      .then(setSrc)
      .catch(() => setSrc(""));
  }, [texto, tamanho]);
  return (
    <div className="inline-block rounded-xl bg-white p-3 leading-[0]">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={`QR code: ${texto}`} width={tamanho} height={tamanho} />
      ) : (
        <span className="block text-sm leading-snug text-[#111]" style={{ width: tamanho }}>
          {texto}
        </span>
      )}
    </div>
  );
}

/** Link da consulta do motorista (o QR da parede e o do comprovante). */
export const linkMotorista = () => (typeof window === "undefined" ? "" : `${window.location.origin}/motorista`);
/** Link de entrada da equipe. */
export const linkEquipe = () => (typeof window === "undefined" ? "" : `${window.location.origin}/login`);
