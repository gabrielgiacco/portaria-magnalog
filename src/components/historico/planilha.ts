// Copia para o Excel: uma linha por registro, colunas separadas por tab.
import { cpfF } from "@/lib/cpf";
import { fDT, fDur } from "@/lib/formato";
import { NOME_OPERACAO, type RegistroDTO } from "@/lib/registro-tipos";

const CABECALHO = [
  "Entrada", "Saída", "Permanência", "Placa", "Carreta", "Bitrem", "Motorista", "CPF",
  "Transportadora", "Fornecedor/cliente", "Operação", "Setor", "Doca", "NF", "Agendamento",
  "Lacres entrada", "Lacres saída", "Registrado por", "Liberado por", "Liberado em", "Saída por", "Status",
];

// Tab ou quebra de linha dentro de um valor quebraria a planilha.
const limpa = (v: unknown) => String(v ?? "").replace(/[\t\r\n]+/g, " ");

const STATUS: Record<RegistroDTO["status"], string> = { SAIU: "Saiu", LIBERADO: "Liberado", PATIO: "No pátio" };

export function paraPlanilha(lista: RegistroDTO[]): string {
  const linhas = lista.map((r) =>
    [
      fDT(r.entrada),
      r.saida ? fDT(r.saida) : "",
      r.saida ? fDur(new Date(r.saida).getTime() - new Date(r.entrada).getTime()) : "",
      r.placa, r.carreta, r.bitrem, r.motorista, cpfF(r.cpf),
      r.transportadora, r.fornecedor, NOME_OPERACAO[r.operacao], r.setor, r.doca, r.nf, r.agendamento,
      r.lacresEnt, r.lacresSai, r.regPor, r.libPor, r.libEm ? fDT(r.libEm) : "", r.saidaPor,
      STATUS[r.status],
    ]
      .map(limpa)
      .join("\t"),
  );
  return [CABECALHO.join("\t"), ...linhas].join("\n");
}
