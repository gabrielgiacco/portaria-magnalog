"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEquipe } from "@/components/EquipeProvider";
import { Folha } from "@/components/ui/Folha";
import { ComprovanteEntrada } from "./ComprovanteEntrada";
import { SecaoLacres } from "./SecaoLacres";
import { SecaoMotorista } from "./SecaoMotorista";
import { SecaoOperacao } from "./SecaoOperacao";
import { SecaoVeiculo } from "./SecaoVeiculo";
import { useFormEntrada } from "./useFormEntrada";

/** Tela de nova entrada da portaria; com ?editar=<id> vira a edicao de um registro. */
export function Entrada() {
  const router = useRouter();
  const editarId = useSearchParams().get("editar") || null;
  const editando = Boolean(editarId);
  const { empresa } = useEquipe();
  const h = useFormEntrada(editarId);

  if (editando && h.carregando) {
    return (
      <div className="miolo max-w-[700px]">
        <p className="text-mu">Carregando registro…</p>
      </div>
    );
  }
  if (editando && h.erroCarga) {
    return (
      <div className="miolo max-w-[700px]">
        <p className="erro" role="alert">{h.erroCarga}</p>
        <Link href="/historico" className="btn btn-g mt-3">
          Voltar ao histórico
        </Link>
      </div>
    );
  }

  return (
    <div className="miolo max-w-[700px]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[26px]">{editando ? "Editar registro" : "Nova entrada"}</h2>
          <p className="text-sm text-mu">
            {editando
              ? "A alteração fica marcada com seu nome e o horário."
              : "Comece pela placa. Dia e horário de entrada são gravados ao registrar."}
          </p>
        </div>
        {editando && (
          <button type="button" className="btn btn-g" onClick={() => router.push("/historico")}>
            Cancelar edição
          </button>
        )}
      </div>

      <form onSubmit={h.enviar} noValidate>
        <SecaoVeiculo form={h.form} set={h.set} agregado={h.dados?.agregado ?? null} novo={!editando} />
        <SecaoMotorista
          form={h.form}
          set={h.set}
          motoristas={h.dados?.motoristas ?? []}
          escolhido={h.escolhido}
          onEscolher={h.escolher}
          novo={!editando}
        />
        <SecaoOperacao form={h.form} set={h.set} setores={empresa.setores} />
        <SecaoLacres form={h.form} set={h.set} editando={editando} />

        <div className="sticky bottom-0 grid gap-1 bg-gradient-to-t from-bg to-transparent pb-3 pt-6">
          <button type="submit" className="btn btn-o w-full" disabled={h.enviando}>
            {h.enviando ? "Aguarde…" : editando ? "Salvar alterações" : "Registrar entrada"}
          </button>
          <div className="erro" role="alert">{h.erro}</div>
        </div>
      </form>

      {!editando && (
        <Folha aberta={Boolean(h.salvo)} onFechar={h.fecharSalvo}>
          {h.salvo && (
            <ComprovanteEntrada
              registro={h.salvo}
              exigeLiberacao={empresa.exigeLiberacao}
              onNova={h.fecharSalvo}
              onVer={() => router.push("/patio")}
            />
          )}
        </Folha>
      )}
    </div>
  );
}
