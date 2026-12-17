"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { novoId } from "@/lib/id";
import { placaValida } from "@/lib/placa";
import type { RegistroDTO } from "@/lib/registro-tipos";
import { useToast } from "@/components/ui/Toast";
import { useEquipe } from "@/components/EquipeProvider";
import { formVazio } from "./tipos";
import type { Form } from "./tipos";
import { desfazerAuto, escolherMotorista, paraCorpo, paraForm, preencherPlaca, validarForm } from "./logica";
import type { Auto } from "./logica";
import type { DadosPlaca, MotoristaConhecido } from "@/lib/placa-conhecida";

/** Estado e chamadas do formulario de entrada (novo ou edicao). */
export function useFormEntrada(editarId: string | null) {
  const router = useRouter();
  const avisar = useToast();
  const { empresas, ehEscritorio } = useEquipe();
  // Porteiro de varias empresas escolhe a do caminhao a cada entrada
  const unica = empresas.length === 1 ? empresas[0].id : "";
  const [empresaId, setEmpresaId] = useState(unica);
  const [form, setForm] = useState<Form>(formVazio);
  const [carregando, setCarregando] = useState(Boolean(editarId));
  const [erroCarga, setErroCarga] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [dados, setDados] = useState<DadosPlaca | null>(null);
  // CPF do motorista escolhido na lista, "outro" ou null (ainda nao escolheu)
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const autoRef = useRef<Auto>({});
  // Ultima versao do formulario, para os preenchimentos calcularem fora do setState
  const formRef = useRef(form);
  formRef.current = form;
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
        if (!vivo) return;
        setForm(paraForm(r));
        setEmpresaId(r.empresaId);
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

  // Placa mudou: desfaz o que veio da placa anterior. Com a placa completa,
  // busca o que ja se sabe dela (motoristas, veiculo, agregado) e preenche.
  const placa = form.placa;
  useEffect(() => {
    setDados(null);
    setEscolhido(null);
    if (editarId) return;
    const auto = autoRef.current;
    autoRef.current = {};
    if (Object.keys(auto).length) setForm(desfazerAuto(formRef.current, auto));
    if (!placaValida(placa)) return;
    let vivo = true;
    api<DadosPlaca>(`/api/registros/ultimo?placa=${placa}${empresaId ? `&empresa=${empresaId}` : ""}`)
      .then((d) => {
        if (!vivo) return;
        setDados(d);
        const r = preencherPlaca(formRef.current, d);
        autoRef.current = r.auto;
        setForm(r.form);
        setEscolhido(r.escolhido);
      })
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [placa, editarId, empresaId]);

  /** Motorista tocado na lista; null = "Outro motorista" (campos limpos para digitar). */
  const escolher = useCallback((m: MotoristaConhecido | null) => {
    const r = escolherMotorista(formRef.current, m, autoRef.current);
    autoRef.current = r.auto;
    setForm(r.form);
    setEscolhido(m ? m.cpf : "outro");
  }, []);

  const set = useCallback((campo: keyof Form, valor: string) => {
    setForm((f) => ({ ...f, [campo]: valor }) as Form);
  }, []);

  const fecharSalvo = useCallback(() => setSalvo(null), []);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const msg = !editarId && !empresaId ? "Escolha a empresa do caminhão." : validarForm(form);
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
        router.push(ehEscritorio ? "/historico" : "/patio");
        return;
      }
      if (!clientIdRef.current) clientIdRef.current = novoId();
      const r = await api<RegistroDTO>("/api/registros", {
        body: { ...paraCorpo(form), clientId: clientIdRef.current, empresaId },
      });
      clientIdRef.current = null;
      autoRef.current = {};
      setForm(formVazio());
      setEmpresaId(unica);
      setSalvo(r);
      window.scrollTo(0, 0);
    } catch (x) {
      setErro((x as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return {
    form, set, erro, enviando, carregando, erroCarga, dados, escolhido, escolher, enviar, salvo, fecharSalvo,
    empresaId, setEmpresaId,
  };
}
