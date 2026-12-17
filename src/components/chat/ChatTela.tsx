"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useEquipe } from "@/components/EquipeProvider";
import { useChat } from "@/components/chat/ChatProvider";
import { NOME_FUNCAO } from "@/lib/abas";
import { CONTATOS_WHATSAPP, HORARIO_CHAT, foneF, linkWhatsapp } from "@/lib/expediente";
import { fD, fT, mesmoDia } from "@/lib/formato";
import { TEXTO_MAX } from "@/lib/chat-tipos";

/**
 * Chat geral entre escritorio e portaria. Fora do horario, manda chamar no
 * WhatsApp. O porteiro de varias empresas tem uma conversa com cada uma.
 */
export function ChatTela() {
  const { eu, empresa, empresas, varias } = useEquipe();
  const [conversa, setConversa] = useState(empresa.id);
  const { mensagens, aberto, erro, enviar } = useChat();
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState("");
  const [permissao, setPermissao] = useState<NotificationPermission | "sem">("sem");
  const fim = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPermissao("Notification" in window ? Notification.permission : "sem");
  }, []);

  const ordenadas = useMemo(
    () => (mensagens ?? []).filter((m) => m.empresaId === conversa).sort((a, b) => a.criadoEm.localeCompare(b.criadoEm)),
    [mensagens, conversa],
  );

  // Com chaves: o Chrome novo devolve uma Promise do scrollIntoView, e o React
  // trataria esse retorno como funcao de limpeza ("destroy is not a function")
  useEffect(() => {
    fim.current?.scrollIntoView({ block: "end" });
  }, [ordenadas.length]);

  async function mandar(e?: React.FormEvent) {
    e?.preventDefault();
    const t = texto.trim();
    if (!t || enviando) return;
    setEnviando(true);
    setErroEnvio("");
    try {
      await enviar(t, conversa);
      setTexto("");
    } catch (x) {
      setErroEnvio((x as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="miolo">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[26px]">Chat</h2>
        <span className={`tag ${aberto ? "tag-k" : "tag-p"}`}>{aberto ? "Aberto agora" : "Fechado agora"}</span>
      </div>

      {varias && (
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Conversa">
          {empresas.map((e) => (
            <button
              key={e.id}
              type="button"
              aria-pressed={conversa === e.id}
              onClick={() => setConversa(e.id)}
              className={`rounded-full border-[1.5px] px-4 py-[6px] text-[14px] font-semibold ${conversa === e.id ? "border-bl bg-bl text-white" : "border-ln bg-pn"}`}
            >
              {e.nome}
            </button>
          ))}
        </div>
      )}

      {permissao === "default" && (
        <button
          type="button"
          className="btn btn-g mb-3 w-full"
          onClick={async () => setPermissao(await Notification.requestPermission())}
        >
          Ativar avisos de mensagem neste navegador
        </button>
      )}

      {erro && <p className="erro" role="alert">{erro}</p>}

      <div className="flex max-h-[60dvh] min-h-[240px] flex-col gap-2 overflow-y-auto rounded-2xl border border-ln bg-bg p-3">
        {!mensagens ? (
          <p className="text-mu">Carregando…</p>
        ) : ordenadas.length === 0 ? (
          <p className="m-auto text-center text-mu">Nenhuma mensagem ainda.</p>
        ) : (
          ordenadas.map((m, i) => {
            const minha = m.autorId === eu.id;
            const novoDia = i === 0 || !mesmoDia(new Date(ordenadas[i - 1].criadoEm), new Date(m.criadoEm));
            return (
              <div key={m.id} className="flex flex-col">
                {novoDia && (
                  <div className="my-2 self-center rounded-full bg-pn px-3 py-1 text-[13px] text-mu">
                    {mesmoDia(new Date(m.criadoEm), Date.now()) ? "Hoje" : fD(m.criadoEm)}
                  </div>
                )}
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 ${
                    minha ? "self-end rounded-br-md bg-bl text-white" : "self-start rounded-bl-md border border-ln bg-pn"
                  }`}
                >
                  {!minha && (
                    <div className="text-[13px] font-semibold text-ort">
                      {m.autorNome} · {NOME_FUNCAO[m.autorFuncao]}
                    </div>
                  )}
                  <div className="whitespace-pre-wrap break-words">{m.texto}</div>
                  <div className={`text-right text-[12px] ${minha ? "text-[#dfe7ff]" : "text-mu"}`}>{fT(m.criadoEm)}</div>
                </div>
              </div>
            );
          })
        )}
        <div ref={fim} />
      </div>

      {aberto ? (
        <form onSubmit={mandar} className="mt-3 flex items-end gap-2">
          <textarea
            className="campo min-h-[52px] flex-1 resize-none"
            rows={2}
            maxLength={TEXTO_MAX}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                mandar();
              }
            }}
            placeholder="Escreva a mensagem"
            aria-label="Mensagem"
          />
          <button className="btn btn-o" disabled={enviando || !texto.trim()}>
            {enviando ? "…" : "Enviar"}
          </button>
        </form>
      ) : (
        <div className="mt-3 rounded-2xl border border-orb bg-orb p-4">
          <p className="m-0 font-semibold">O chat funciona de {HORARIO_CHAT}.</p>
          <p className="mb-3 mt-1 text-mu">Fora desse horário, chame no WhatsApp:</p>
          <div className="flex flex-wrap gap-[10px]">
            {CONTATOS_WHATSAPP.map((c) => (
              <a key={c.numero} className="btn btn-k flex-[1_1_200px]" href={linkWhatsapp(c.numero)} target="_blank" rel="noopener noreferrer">
                {c.nome} · {foneF(c.numero)}
              </a>
            ))}
          </div>
        </div>
      )}
      <p className="erro" role="alert">{erroEnvio}</p>
    </div>
  );
}
