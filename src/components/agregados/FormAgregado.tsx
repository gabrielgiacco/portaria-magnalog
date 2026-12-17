"use client";

import { useState } from "react";
import { Placa } from "@/components/Placa";
import { api } from "@/lib/api";
import { cpfF, cpfMask } from "@/lib/cpf";
import { placaMask } from "@/lib/placa";
import { lerAgregado, type AgregadoDTO } from "@/lib/agregado";

/** Cadastro novo (sem `atual`) ou correcao de um agregado. So o escritorio usa. */
export function FormAgregado({
  atual,
  onSalvo,
  onCancelar,
}: {
  atual?: AgregadoDTO;
  onSalvo: (a: AgregadoDTO) => void;
  onCancelar?: () => void;
}) {
  const [placa, setPlaca] = useState(atual?.placa ?? "");
  const [motorista, setMotorista] = useState(atual?.motorista ?? "");
  const [cpf, setCpf] = useState(atual ? cpfF(atual.cpf) : "");
  const [telefone, setTelefone] = useState(atual?.telefone ?? "");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    const corpo = { placa, motorista, cpf, telefone };
    const r = lerAgregado(corpo);
    if (!r.ok) return setErro(r.erro);
    setErro("");
    setEnviando(true);
    try {
      const a = await api<AgregadoDTO>(atual ? `/api/agregados/${atual.id}` : "/api/agregados", {
        method: atual ? "PATCH" : "POST",
        body: corpo,
      });
      if (!atual) {
        setPlaca("");
        setMotorista("");
        setCpf("");
        setTelefone("");
      }
      onSalvo(a);
    } catch (x) {
      setErro((x as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={salvar} noValidate className="grid gap-3 rounded-2xl border border-ln bg-pn p-4">
      <h3 className="m-0 text-[19px]">{atual ? "Corrigir cadastro" : "Novo agregado"}</h3>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex-[1_1_180px]">
          <span className="rotulo">Placa do cavalo <em className="not-italic text-ort">*</em></span>
          <input
            className="campo font-cond text-[20px] tracking-[.08em]"
            value={placa}
            onChange={(e) => setPlaca(placaMask(e.target.value))}
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            placeholder="ABC1D23"
          />
        </label>
        <Placa placa={placa} tamanho="s" />
      </div>
      <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))]">
        <label>
          <span className="rotulo">Motorista <em className="not-italic text-ort">*</em></span>
          <input className="campo" value={motorista} onChange={(e) => setMotorista(e.target.value)} autoComplete="off" />
        </label>
        <label>
          <span className="rotulo">CPF <em className="not-italic text-ort">*</em></span>
          <input className="campo" value={cpf} onChange={(e) => setCpf(cpfMask(e.target.value))} inputMode="numeric" autoComplete="off" />
        </label>
        <label>
          <span className="rotulo">Telefone</span>
          <input className="campo" value={telefone} onChange={(e) => setTelefone(e.target.value)} inputMode="tel" autoComplete="off" />
        </label>
      </div>
      <div className="flex flex-wrap gap-[10px] [&>.btn]:flex-[1_1_150px]">
        <button className="btn btn-o" disabled={enviando}>{enviando ? "Aguarde…" : atual ? "Salvar correção" : "Cadastrar agregado"}</button>
        {onCancelar && (
          <button type="button" className="btn btn-g" onClick={onCancelar}>
            Cancelar
          </button>
        )}
      </div>
      <p className="erro m-0" role="alert">{erro}</p>
    </form>
  );
}
