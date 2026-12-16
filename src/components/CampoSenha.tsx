"use client";

import { useState } from "react";

// Campo de senha com botao para ver o que foi digitado: no celular da guarita
// e facil errar uma letra sem perceber.
export function CampoSenha({ name, autoComplete, placeholder }: { name: string; autoComplete: string; placeholder?: string }) {
  const [ver, setVer] = useState(false);
  return (
    <div className="relative">
      <input
        name={name}
        type={ver ? "text" : "password"}
        className="campo pr-[84px]"
        autoComplete={autoComplete}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        placeholder={placeholder}
      />
      <button
        type="button"
        aria-pressed={ver}
        aria-label={ver ? "Esconder a senha" : "Mostrar a senha"}
        onClick={() => setVer((v) => !v)}
        className="absolute right-1 top-1/2 min-h-[40px] -translate-y-1/2 rounded-lg px-3 text-sm font-semibold text-blt"
      >
        {ver ? "Esconder" : "Mostrar"}
      </button>
    </div>
  );
}
