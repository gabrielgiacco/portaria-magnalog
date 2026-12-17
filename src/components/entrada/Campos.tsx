// Blocos de campo do formulario de entrada, na versao compacta (cabe numa tela
// de celular): rotulo pequeno, campo de 44 px, dois por linha.
import type React from "react";
import type { CampoTexto } from "@/lib/registro-tipos";
import type { Form } from "./tipos";

export type SetCampo = (campo: keyof Form, valor: string) => void;

/** Ligacao de um campo de texto ao estado do formulario. */
export function ligar(form: Form, set: SetCampo, campo: CampoTexto) {
  return {
    value: form[campo],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      set(campo, e.target.value),
  };
}

/** Dois campos lado a lado, mesmo no celular. */
export function Linha({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-2">{children}</div>;
}

export function Rotulo({ texto, obrigatorio = false }: { texto: string; obrigatorio?: boolean }) {
  return (
    <span className="mb-[2px] block text-[12px] font-semibold text-mu">
      {texto}
      {obrigatorio && <b className="text-ort"> *</b>}
    </span>
  );
}

/** Campo com rotulo. Para botoes (Segmentado) use Rotulo, nao label. */
export function Campo({
  rotulo,
  obrigatorio = false,
  className = "",
  children,
}: {
  rotulo: string;
  obrigatorio?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <Rotulo texto={rotulo} obrigatorio={obrigatorio} />
      {children}
    </label>
  );
}
