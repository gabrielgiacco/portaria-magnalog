"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useEquipe } from "@/components/EquipeProvider";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { noExpediente } from "@/lib/expediente";
import type { MensagemDTO, RespostaChat } from "@/lib/chat-tipos";

const INTERVALO_MS = 10_000;

type Chat = {
  mensagens: MensagemDTO[] | null;
  aberto: boolean;
  naoLidas: number;
  erro: string;
  enviar: (texto: string, empresaId: string) => Promise<void>;
};

const Ctx = createContext<Chat | null>(null);

/**
 * Chat geral da empresa. Fica no layout da equipe para buscar mensagens novas
 * em qualquer aba (a cada 10 s, so no horario comercial) e avisar: contador na
 * aba Chat, numero no titulo da pagina e notificacao do navegador quando a
 * pessoa nao esta olhando o chat. "Lido" fica guardado no proprio aparelho.
 */
export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { eu } = useEquipe();
  const toast = useToast();
  const router = useRouter();
  const naTela = usePathname() === "/chat";
  const [mensagens, setMensagens] = useState<MensagemDTO[] | null>(null);
  const [aberto, setAberto] = useState(() => noExpediente());
  const [erro, setErro] = useState("");
  const chaveLido = `pm.chat.lido.${eu.id}`;
  const [lido, setLido] = useState("");
  const ultima = useRef<string | null>(null);
  const carregou = useRef(false);
  const ids = useRef(new Set<string>());

  useEffect(() => {
    setLido(localStorage.getItem(chaveLido) ?? "");
  }, [chaveLido]);

  const avisar = useCallback(
    (novas: MensagemDTO[]) => {
      const deOutros = novas.filter((m) => m.autorId !== eu.id);
      if (!deOutros.length || (naTela && document.visibilityState === "visible")) return;
      const m = deOutros[deOutros.length - 1];
      const titulo = deOutros.length > 1 ? `${deOutros.length} mensagens novas no chat` : `Mensagem de ${m.autorNome}`;
      try {
        if (!("Notification" in window) || Notification.permission !== "granted") throw new Error();
        const n = new Notification(titulo, { body: m.texto.slice(0, 140), tag: "pm-chat" });
        n.onclick = () => {
          window.focus();
          router.push("/chat");
          n.close();
        };
      } catch {
        // Sem permissao, ou Android (que so mostra notificacao via service worker): aviso na tela
        toast(`${titulo}: ${m.texto.slice(0, 80)}`);
      }
    },
    [eu.id, naTela, router, toast],
  );
  // Ref para a busca nao ser recriada (e reiniciar o intervalo) a cada troca de aba
  const avisarRef = useRef(avisar);
  avisarRef.current = avisar;

  const buscar = useCallback(async () => {
    try {
      const url = ultima.current ? `/api/chat?desde=${encodeURIComponent(ultima.current)}` : "/api/chat";
      const r = await api<RespostaChat>(url);
      setAberto(r.aberto);
      setErro("");
      const novas = r.mensagens.filter((m) => !ids.current.has(m.id));
      novas.forEach((m) => ids.current.add(m.id));
      if (novas.length || !carregou.current) setMensagens((atual) => [...(atual ?? []), ...novas]);
      if (r.mensagens.length) ultima.current = r.mensagens[r.mensagens.length - 1].criadoEm;
      if (carregou.current) avisarRef.current(novas);
      carregou.current = true;
    } catch (e) {
      setErro((e as Error).message);
    }
  }, []);

  // Primeira carga sempre (mostra o historico); depois so busca no horario comercial
  useEffect(() => {
    buscar();
    const t = setInterval(() => {
      const abre = noExpediente();
      setAberto(abre);
      if (abre) buscar();
    }, INTERVALO_MS);
    return () => clearInterval(t);
  }, [buscar]);

  const ultimaVista = mensagens?.length ? mensagens[mensagens.length - 1].criadoEm : "";

  // Olhando o chat = tudo lido
  useEffect(() => {
    if (!naTela || !ultimaVista || document.visibilityState !== "visible" || ultimaVista <= lido) return;
    localStorage.setItem(chaveLido, ultimaVista);
    setLido(ultimaVista);
  }, [naTela, ultimaVista, lido, chaveLido]);

  const naoLidas = (mensagens ?? []).filter((m) => m.autorId !== eu.id && m.criadoEm > lido).length;

  useEffect(() => {
    const base = document.title.replace(/^\(\d+\) /, "");
    document.title = naoLidas ? `(${naoLidas}) ${base}` : base;
  }, [naoLidas]);

  const enviar = useCallback(async (texto: string, empresaId: string) => {
    const m = await api<MensagemDTO>("/api/chat", { body: { texto, empresaId } });
    if (ids.current.has(m.id)) return;
    ids.current.add(m.id);
    setMensagens((atual) => [...(atual ?? []), m]);
  }, []);

  return <Ctx.Provider value={{ mensagens, aberto, naoLidas, erro, enviar }}>{children}</Ctx.Provider>;
}

export function useChat() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useChat fora do ChatProvider");
  return c;
}
