"use client";

import { useState } from "react";
import { Segmentado } from "@/components/ui/Segmentado";
import { cpfMask } from "@/lib/cpf";
import { placaMask } from "@/lib/placa";
import { NOME_OPERACAO } from "@/lib/registro-tipos";
import type { Operacao } from "@/lib/registro-tipos";
import type { AgregadoDTO } from "@/lib/agregado";
import { CampoNome } from "./CampoNome";
import { CampoPlaca, PLACA_PROPS } from "./CampoPlaca";
import { Campo, Linha, Rotulo, ligar } from "./Campos";
import { EscolhaMotorista } from "./EscolhaMotorista";
import type { useFormEntrada } from "./useFormEntrada";
import { useEquipe } from "@/components/EquipeProvider";

const OPERACOES: { valor: Operacao; rotulo: string }[] = [
  { valor: "DESCARGA", rotulo: NOME_OPERACAO.DESCARGA },
  { valor: "COLETA", rotulo: NOME_OPERACAO.COLETA },
];
const LACRES = [
  { valor: "com" as const, rotulo: "Com" },
  { valor: "sem" as const, rotulo: "Sem" },
];

/**
 * Formulario de entrada compacto: o do dia a dia a vista, dois por linha; o
 * que e raro fica fechado em "Mais dados". Usado na janela (nova entrada) e
 * na pagina de edicao (editando = true: mostra tambem o horario).
 */
export function CamposEntrada({
  h,
  setores,
  editando,
}: {
  h: ReturnType<typeof useFormEntrada>;
  setores: string[];
  editando: boolean;
}) {
  const { form, set } = h;
  const novo = !editando;
  const { empresas, varias } = useEquipe();
  // Setor de um registro antigo pode nao estar mais na lista: mantem o valor.
  const opcoesSetor = form.setor && !setores.includes(form.setor) ? [...setores, form.setor] : setores;
  // Na edicao, "Mais dados" ja abre se houver algo preenchido la dentro
  const [maisAberto] = useState(
    () => editando && Boolean(form.bitrem || form.aj1 || form.aj2 || form.nf || form.agendamento || form.senha || form.obs),
  );
  const campo = "campo campo-c";

  return (
    <div className="grid gap-[10px]">
      {novo && varias && (
        <Campo rotulo="Empresa" obrigatorio>
          <Segmentado
            rotulo="Empresa"
            compacto
            opcoes={empresas.map((e) => ({ valor: e.id, rotulo: e.nome }))}
            valor={h.empresaId}
            onChange={h.setEmpresaId}
          />
        </Campo>
      )}
      <Linha>
        <CampoPlaca form={form} set={set} novo={novo} empresaId={h.empresaId} />
        <Campo rotulo="Carreta">
          <input
            {...PLACA_PROPS}
            {...ligar(form, set, "carreta")}
            className={`${campo} font-cond text-[18px] tracking-[.08em]`}
            onChange={(e) => set("carreta", placaMask(e.target.value))}
          />
        </Campo>
      </Linha>

      {novo && <AvisoAgregado agregado={h.dados?.agregado ?? null} />}
      {novo && <EscolhaMotorista motoristas={h.dados?.motoristas ?? []} escolhido={h.escolhido} onEscolher={h.escolher} />}

      <CampoNome form={form} set={set} novo={novo} empresaId={h.empresaId} onEscolher={h.escolher} />
      <Linha>
        <Campo rotulo="CPF" obrigatorio>
          <input
            className={campo}
            inputMode="numeric"
            autoComplete="off"
            placeholder="000.000.000-00"
            {...ligar(form, set, "cpf")}
            onChange={(e) => set("cpf", cpfMask(e.target.value))}
          />
        </Campo>
        <Campo rotulo="Telefone">
          <input className={campo} inputMode="tel" autoComplete="off" {...ligar(form, set, "telefone")} />
        </Campo>
      </Linha>

      <div>
        <Rotulo texto="Operação" obrigatorio />
        <Segmentado opcoes={OPERACOES} valor={form.operacao} onChange={(v) => set("operacao", v)} rotulo="Tipo de operação" />
      </div>
      <Linha>
        <Campo rotulo="Setor">
          <select className={campo} {...ligar(form, set, "setor")}>
            <option value="">—</option>
            {opcoesSetor.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Campo>
        <Campo rotulo="Doca">
          <input className={campo} autoComplete="off" {...ligar(form, set, "doca")} />
        </Campo>
      </Linha>
      <Linha>
        <Campo rotulo="Transportadora">
          <input className={campo} autoComplete="off" {...ligar(form, set, "transportadora")} />
        </Campo>
        <Campo rotulo="Fornecedor / cliente">
          <input className={campo} autoComplete="off" {...ligar(form, set, "fornecedor")} />
        </Campo>
      </Linha>
      <Linha>
        <div className="min-w-0">
          <Rotulo texto="Lacres" />
          <Segmentado opcoes={LACRES} valor={form.lacres} onChange={(v) => set("lacres", v)} rotulo="Lacres" />
        </div>
        <Campo rotulo="Nº dos lacres">
          <input className={campo} autoComplete="off" {...ligar(form, set, "lacresEnt")} />
        </Campo>
      </Linha>

      <details open={maisAberto} className="rounded-[10px] border-[1.5px] border-dashed border-ln px-3 py-1">
        <summary className="flex min-h-[40px] cursor-pointer flex-wrap items-center gap-x-2 font-semibold text-blt">
          Mais dados
          <small className="font-normal text-mu">bitrem, RG, CNH, ajudantes, NF, agendamento, obs.</small>
        </summary>
        <div className="grid gap-[10px] pb-2 pt-1">
          <Linha>
            <Campo rotulo="Bitrem (2ª carreta)">
              <input
                {...PLACA_PROPS}
                {...ligar(form, set, "bitrem")}
                className={`${campo} font-cond text-[18px] tracking-[.08em]`}
                onChange={(e) => set("bitrem", placaMask(e.target.value))}
              />
            </Campo>
            <Campo rotulo="Nº da nota fiscal">
              <input className={campo} inputMode="numeric" autoComplete="off" {...ligar(form, set, "nf")} />
            </Campo>
          </Linha>
          <Linha>
            <Campo rotulo="RG">
              <input className={campo} autoComplete="off" {...ligar(form, set, "rg")} />
            </Campo>
            <Campo rotulo="CNH">
              <input className={campo} inputMode="numeric" autoComplete="off" {...ligar(form, set, "cnh")} />
            </Campo>
          </Linha>
          <Linha>
            <Campo rotulo="Ajudante 1">
              <input className={campo} autoComplete="off" {...ligar(form, set, "aj1")} />
            </Campo>
            <Campo rotulo="RG ajudante 1">
              <input className={campo} autoComplete="off" {...ligar(form, set, "aj1rg")} />
            </Campo>
          </Linha>
          <Linha>
            <Campo rotulo="Ajudante 2">
              <input className={campo} autoComplete="off" {...ligar(form, set, "aj2")} />
            </Campo>
            <Campo rotulo="RG ajudante 2">
              <input className={campo} autoComplete="off" {...ligar(form, set, "aj2rg")} />
            </Campo>
          </Linha>
          <Linha>
            <Campo rotulo="Agendamento">
              <input className={campo} autoComplete="off" {...ligar(form, set, "agendamento")} />
            </Campo>
            <Campo rotulo="Senha">
              <input className={campo} autoComplete="off" {...ligar(form, set, "senha")} />
            </Campo>
          </Linha>
          {editando && (
            <Campo rotulo="Horário de entrada">
              <input type="datetime-local" className={campo} value={form.entrada} onChange={(e) => set("entrada", e.target.value)} />
            </Campo>
          )}
          <Campo rotulo="Observações">
            <textarea className="campo min-h-[64px]" rows={2} {...ligar(form, set, "obs")} />
          </Campo>
        </div>
      </details>
    </div>
  );
}

function AvisoAgregado({ agregado }: { agregado: AgregadoDTO | null }) {
  if (!agregado) return null;
  return agregado.ativo ? (
    <p className="rounded-[10px] bg-okb px-3 py-2 text-sm text-okt" role="status">
      ✓ <b>Agregado autorizado</b> · {agregado.motorista}
    </p>
  ) : (
    <p className="rounded-[10px] border border-rd px-3 py-2 text-sm text-rd" role="alert">
      <b>Agregado bloqueado pelo escritório</b> · {agregado.motorista}. Confirme antes de deixar entrar.
    </p>
  );
}
