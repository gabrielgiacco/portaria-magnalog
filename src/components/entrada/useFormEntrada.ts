"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { novoId } from "@/lib/id";
import { placaValida } from "@/lib/placa";
import type { RegistroDTO } from "@/lib/registro-tipos";
import { useToast } from "@/components/ui/Toast";
import { formVazio } from "./tipos";
import type { Form, UltimoRegistro } from "./tipos";
import { paraCorpo, paraForm, preencherAgregado, preencherVazios, validarForm } from "./logica";
import type { AgregadoDTO } from "@/lib/agregado";

/** Estado e chamadas do formulario de entrada (novo ou edicao). */
export function useFormEntrada(editarId: string | null) {
  const router = useRouter();
  const avisar = useToast();
  const [form, setForm] = useState<Form>(formVazio);
  const [carregando, setCarregando] = useState(Boolean(editarId));
  const [erroCarga, setErroCarga] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [sugestao, setSugestao] = useState<UltimoRegistro | null>(null);
  const [agregado, setAgregado] = useState<AgregadoDTO | null>(null);
  const [salvo, setSalvo] = useState<RegistroDTO | null>(null);
  // Mesmo id em todos os reenvios ate o servidor confirmar: toque duplo nao duplica.
  const clientIdRef = useRef<string | null>(null);

  // Carrega o registro no modo edicao.
  useEffect(() => {
    if (!editarId) {
      setForm(formVazio());
      return;
    }
    let vivo = true;
    setCarregando(true);
    setErroCarga("");
    api<RegistroDTO>(`/api/registros/${editarId}`)
      .then((r) => {
        if (vivo) setForm(paraForm(r));
      })
      .catch((x) => {
        if (vivo) setErroCarga((x as Error).message);
      })
      .finally(() => {
        if (vivo) setCarregando(false);
      });
    return () => {
      vivo = false;
    };
  }, [editarId]);

  // Com a placa completa, procura a ultima entrada dela e se e agregado (so no
  // cadastro novo). Agregado autorizado ja preenche o motorista dele.
  const placa = form.placa;
  useEffect(() => {
    setSugestao(null);
    setAgregado(null);
    if (editarId || !placaValida(placa)) return;
    let vivo = true;
    api<{ ultimo: UltimoRegistro | null; agregado: AgregadoDTO | null }>(`/api/registros/ultimo?placa=${placa}`)
      .then((r) => {
        if (!vivo) return;
        setSugestao(r.ultimo);
        setAgregado(r.agregado);
        const a = r.agregado;
        if (a?.ativo) setForm((f) => preencherAgregado(f, a));
      })
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [placa, editarId]);

  const set = useCallback((campo: keyof Form, valor: string) => {
    setForm((f) => ({ ...f, [campo]: valor }) as Form);
  }, []);

  const preencher = useCallback(() => {
    if (!sugestao) return;
    setForm((f) => preencherVazios(f, sugestao));
    setSugestao(null);
    avisar("Dados do último registro preenchidos — confira.");
  }, [sugestao, avisar]);

  const fecharSalvo = useCallback(() => setSalvo(null), []);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const msg = validarForm(form);
    if (msg) {
      setErro(msg);
      return;
    }
    setErro("");
    setEnviando(true);
    try {
      if (editarId) {
        await api(`/api/registros/${editarId}`, { method: "PATCH", body: paraCorpo(form) });
        avisar("Registro atualizado.");
        router.push("/historico");
        return;
      }
      if (!clientIdRef.current) clientIdRef.current = novoId();
      const r = await api<RegistroDTO>("/api/registros", {
        body: { ...paraCorpo(form), clientId: clientIdRef.current },
      });
      clientIdRef.current = null;
      setForm(formVazio());
      setSugestao(null);
      setAgregado(null);
      setSalvo(r);
      window.scrollTo(0, 0);
    } catch (x) {
      setErro((x as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return {
    form, set, erro, enviando, carregando, erroCarga, sugestao, agregado, preencher, enviar, salvo, fecharSalvo,
  };
}
