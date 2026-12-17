"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { TipoFoto } from "@prisma/client";
import { useEquipe } from "@/components/EquipeProvider";
import { Segmentado } from "@/components/ui/Segmentado";
import { api } from "@/lib/api";
import { fT } from "@/lib/formato";
import { novoId } from "@/lib/id";
import { reduzirFoto } from "@/lib/foto-reduzir";
import { NOME_TIPO_FOTO, TIPOS_FOTO, type FotoDTO } from "@/lib/foto-tipos";

/**
 * Fotos de um registro: galeria + botao que abre a camera traseira. A foto e
 * reduzida no aparelho e vai direto para o R2 (link assinado), sem passar pela
 * Vercel. So o escritorio apaga. Com `naSaida` (formulario de saida) mostra e
 * envia so as fotos da saida, comecando pelo Bau; `onEnviando` avisa quantas
 * ainda estao subindo, para a saida nao ser confirmada no meio do envio.
 *   <FotosRegistro registroId={r.id} />
 */
export function FotosRegistro({ registroId, naSaida = false, onEnviando }: { registroId: string; naSaida?: boolean; onEnviando?: (n: number) => void }) {
  const { ehEscritorio } = useEquipe();
  const [fotos, setFotos] = useState<FotoDTO[] | null>(null);
  const [tipo, setTipo] = useState<TipoFoto>(naSaida ? "BAU" : "PLACA");
  const [enviando, setEnviando] = useState(0);
  const [erro, setErro] = useState("");
  const entrada = useRef<HTMLInputElement>(null);

  const carregar = useCallback(async () => {
    try {
      setFotos(await api<FotoDTO[]>(`/api/registros/${registroId}/fotos`));
    } catch (e) {
      setErro((e as Error).message);
    }
  }, [registroId]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => {
    onEnviando?.(enviando);
  }, [enviando, onEnviando]);

  async function enviarUma(arquivo: File, t: TipoFoto) {
    const blob = await reduzirFoto(arquivo);
    const { chave, url } = await api<{ chave: string; url: string }>(`/api/registros/${registroId}/fotos/assinar`, { body: { tipo: t } });
    const put = await fetch(url, { method: "PUT", headers: { "Content-Type": "image/jpeg" }, body: blob });
    if (!put.ok) throw new Error(`O envio da foto falhou (${put.status}). Tente de novo.`);
    const f = await api<FotoDTO>(`/api/registros/${registroId}/fotos`, { body: { chave, tipo: t, clientId: novoId(), naSaida } });
    setFotos((atual) => [...(atual ?? []), f]);
  }

  async function escolheu(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivos = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!arquivos.length) return;
    setErro("");
    setEnviando(arquivos.length);
    for (const a of arquivos) {
      try {
        await enviarUma(a, tipo);
      } catch (x) {
        setErro((x as Error).message);
      }
      setEnviando((n) => n - 1);
    }
  }

  async function apagar(f: FotoDTO) {
    if (!window.confirm(`Apagar esta foto (${NOME_TIPO_FOTO[f.tipo]})?`)) return;
    try {
      await api(`/api/fotos/${f.id}`, { method: "DELETE" });
      setFotos((atual) => (atual ?? []).filter((x) => x.id !== f.id));
    } catch (x) {
      setErro((x as Error).message);
    }
  }

  const lista = naSaida ? fotos?.filter((f) => f.naSaida) : fotos;

  return (
    <section className={naSaida ? "text-left" : "mt-5 text-left"}>
      <h3 className="mb-2 text-[19px]">{naSaida ? "Fotos da saída" : "Fotos"}</h3>
      {naSaida && <p className="-mt-1 mb-2 text-sm text-mu">Opcional. Ex.: baú fechado, lacre colocado.</p>}

      {lista && lista.length > 0 && (
        <div className="mb-3 grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-2">
          {lista.map((f) => (
            <figure key={f.id} className="relative m-0 overflow-hidden rounded-xl border border-ln bg-pn">
              <a href={f.url} target="_blank" rel="noopener noreferrer" aria-label={`Abrir foto: ${NOME_TIPO_FOTO[f.tipo]}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- link assinado do R2, sem otimizacao do Next */}
                <img src={f.url} alt={NOME_TIPO_FOTO[f.tipo]} loading="lazy" className="block aspect-square w-full object-cover" />
              </a>
              <figcaption className="px-2 py-1 text-[13px] text-mu">
                {NOME_TIPO_FOTO[f.tipo]}{f.naSaida && !naSaida ? " · saída" : ""} · {fT(f.criadoEm)}
              </figcaption>
              {ehEscritorio && (
                <button
                  type="button"
                  onClick={() => apagar(f)}
                  className="absolute right-1 top-1 h-8 w-8 rounded-full bg-black/60 text-white"
                  aria-label="Apagar foto"
                >
                  ×
                </button>
              )}
            </figure>
          ))}
        </div>
      )}
      {!naSaida && fotos && fotos.length === 0 && <p className="mb-3 text-sm text-mu">Nenhuma foto ainda.</p>}

      <Segmentado opcoes={TIPOS_FOTO} valor={tipo} onChange={setTipo} compacto rotulo="Tipo da foto" />
      <input ref={entrada} type="file" accept="image/*" capture="environment" multiple hidden onChange={escolheu} />
      <button type="button" className={`btn ${naSaida ? "btn-g" : "btn-o"} mt-3 w-full`} disabled={enviando > 0} onClick={() => entrada.current?.click()}>
        {enviando > 0 ? `Enviando ${enviando} foto${enviando > 1 ? "s" : ""}…` : `Tirar foto (${NOME_TIPO_FOTO[tipo]})`}
      </button>
      <p className="erro" role="alert">{erro}</p>
    </section>
  );
}
