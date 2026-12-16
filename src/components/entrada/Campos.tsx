// Blocos de layout e de campo usados pelas secoes do formulario de entrada.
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

export function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="mt-5 grid gap-3 border-t border-ln pt-4">
      <h3 className="text-[19px]">{titulo}</h3>
      {children}
    </section>
  );
}

/** Campos pequenos lado a lado; quebram para uma coluna em tela estreita. */
export function Grade({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="grid gap-3"
      style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%,150px),1fr))" }}
    >
      {children}
    </div>
  );
}

export function Rotulo({ texto, obrigatorio = false }: { texto: string; obrigatorio?: boolean }) {
  return (
    <span className="rotulo">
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
    <label className={`block ${className}`}>
      <Rotulo texto={rotulo} obrigatorio={obrigatorio} />
      {children}
    </label>
  );
}
