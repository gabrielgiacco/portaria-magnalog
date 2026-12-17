"use client";

import { Placa } from "@/components/Placa";
import { Comprovante } from "@/components/registro/Comprovante";
import { fDY, fT } from "@/lib/formato";
import type { ConsultaMotorista } from "@/lib/registro-tipos";
import { RegrasEmpresa } from "./RegrasEmpresa";
import type { Credencial } from "./credencial";

/** Comprovante do motorista: o registro mais recente, entradas anteriores e as regras. */
export function ComprovanteView({
  cred,
  dados,
  atualizando,
  onAtualizar,
  onSair,
  onDados,
}: {
  cred: Credencial;
  dados: ConsultaMotorista;
  atualizando: boolean;
  onAtualizar: () => void;
  onSair: () => void;
  onDados: (d: ConsultaMotorista) => void;
}) {
  const { empresa, registros } = dados;
  const [atual, ...anteriores] = registros;
  const primeiro = atual.motorista.trim().split(/\s+/)[0] ?? "";
  const nome = primeiro.charAt(0).toUpperCase() + primeiro.slice(1).toLowerCase();
  // Entrou em mais de uma empresa do condominio: cada linha diz qual
  const variasEmpresas = new Set(registros.map((r) => r.empresaNome)).size > 1;

  return (
    <main>
      <div className="faixa">
        <div className="mx-auto flex max-w-[640px] flex-wrap items-center justify-between gap-4 pb-[clamp(30px,6vw,44px)] pt-[clamp(26px,5vw,40px)]">
          <div>
            <h2 className="text-[clamp(28px,6vw,36px)]">Seu comprovante</h2>
            <p className="mt-1 text-[15px] text-[#dfe7ff]">{empresa.nome}</p>
          </div>
          <button type="button" onClick={onSair} className="btn border-white/40 bg-white/10 px-5">
            Sair
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-[640px] px-[max(4vw,16px)] pb-12 pt-[18px]">
        <p className="text-mu">Olá, {nome}. Só a portaria e o escritório podem alterar estes dados.</p>

        <div className="mt-4">
          <Comprovante r={atual} empresa={empresa.nome} exigeLiberacao={empresa.exigeLiberacao} />
        </div>

        {anteriores.length > 0 && (
          <section className="mt-[30px]">
            <h3 className="text-[20px]">Entradas anteriores</h3>
            <ul className="mt-2">
              {anteriores.map((r) => {
                const origem = r.fornecedor || r.transportadora;
                return (
                  <li key={r.id} className="flex items-center gap-4 border-b border-ln py-3">
                    <Placa placa={r.placa} tamanho="s" />
                    <div className="min-w-0">
                      <strong className="block">{fDY(r.entrada)}</strong>
                      <span className="text-sm text-mu">
                        {fT(r.entrada)} → {r.saida ? fT(r.saida) : "no pátio"}
                        {variasEmpresas ? ` · ${r.empresaNome}` : ""}
                        {origem ? ` · ${origem}` : ""}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <button type="button" onClick={onAtualizar} disabled={atualizando} className="btn btn-g mt-4 w-full">
          Atualizar
        </button>

        <div className="mt-[30px]">
          <RegrasEmpresa empresa={empresa} registro={atual} cred={cred} onDados={onDados} />
        </div>
      </div>
    </main>
  );
}
