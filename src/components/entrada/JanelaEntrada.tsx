"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useEquipe } from "@/components/EquipeProvider";
import { fD, fT } from "@/lib/formato";
import { CamposEntrada } from "./CamposEntrada";
import { ComprovanteEntrada } from "./ComprovanteEntrada";
import { useFormEntrada } from "./useFormEntrada";

/**
 * Nova entrada numa janela so: tela cheia no celular, caixa no centro no
 * computador. Cabecalho e botao ficam fixos; so os campos rolam, se precisar.
 * Depois de registrar, a mesma janela mostra o comprovante e as fotos.
 */
export function JanelaEntrada({ onFechar, onSalvou }: { onFechar: () => void; onSalvou: () => void }) {
  const router = useRouter();
  const { empresaDe } = useEquipe();
  const h = useFormEntrada(null);
  const salvo = h.salvo;

  useEffect(() => {
    if (salvo) onSalvou();
  }, [salvo, onSalvou]);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && onFechar();
    document.addEventListener("keydown", tecla);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", tecla);
      document.body.style.overflow = "";
    };
  }, [onFechar]);

  return (
    <div className="fixed inset-0 z-50 flex justify-center md:items-center md:p-6">
      <div className="absolute inset-0 hidden bg-[rgba(5,10,25,.55)] md:block" onClick={onFechar} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={salvo ? "Entrada registrada" : "Nova entrada"}
        className="relative flex h-full w-full flex-col bg-bg md:h-auto md:max-h-[92vh] md:max-w-[680px] md:rounded-[20px] md:shadow-2xl"
      >
        <header className="flex flex-none items-center justify-between gap-3 border-b border-ln px-4 py-2">
          <div>
            <h2 className="text-[20px] leading-tight">{salvo ? "Entrada registrada" : "Nova entrada"}</h2>
            <p className="text-[12px] text-mu">
              {salvo ? `${fD(salvo.entrada)} às ${fT(salvo.entrada)}` : "Dia e hora gravados ao registrar"}
            </p>
          </div>
          <button type="button" onClick={onFechar} aria-label="Fechar" className="h-10 w-10 flex-none rounded-full bg-pn text-[24px] leading-none">
            ×
          </button>
        </header>

        {salvo ? (
          <ComprovanteEntrada
            registro={salvo}
            exigeLiberacao={empresaDe(salvo.empresaId).exigeLiberacao}
            onNova={h.fecharSalvo}
            onVer={() => {
              onFechar();
              router.push("/patio");
            }}
          />
        ) : (
          <form onSubmit={h.enviar} noValidate className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
              <CamposEntrada h={h} setores={empresaDe(h.empresaId).setores} editando={false} />
            </div>
            <footer className="flex-none border-t border-ln px-4 pb-4 pt-2">
              {h.erro && (
                <p className="mb-2 text-sm font-semibold text-rd" role="alert">
                  {h.erro}
                </p>
              )}
              <button type="submit" className="btn btn-o w-full text-[18px]" disabled={h.enviando}>
                {h.enviando ? "Aguarde…" : "Registrar entrada"}
              </button>
            </footer>
          </form>
        )}
      </div>
    </div>
  );
}
