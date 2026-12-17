// Formato do registro que trafega entre a API e as telas. Sem import do
// Prisma em runtime: este arquivo roda no navegador.

export type Operacao = "DESCARGA" | "COLETA";
// CARRETA / CARRETA_LIBERADA: o cavalo saiu e a carreta ficou guardada no patio
export type Status = "PATIO" | "LIBERADO" | "CARRETA" | "CARRETA_LIBERADA" | "SAIU";

export const NOME_OPERACAO: Record<Operacao, string> = { DESCARGA: "Descarga", COLETA: "Coleta" };

/** Campos de texto que o formulario de entrada preenche (todos opcionais exceto placa, motorista, cpf). */
export const CAMPOS_TEXTO = [
  "placa", "carreta", "bitrem",
  "motorista", "cpf", "rg", "cnh", "telefone",
  "aj1", "aj1rg", "aj2", "aj2rg",
  "transportadora", "fornecedor", "setor", "doca", "nf", "agendamento", "senha",
  "lacresEnt", "obs",
] as const;
export type CampoTexto = (typeof CAMPOS_TEXTO)[number];

export type RegistroDTO = {
  id: string;
  clientId: string;
  empresaId: string;
  placa: string;
  carreta: string | null;
  bitrem: string | null;
  motorista: string;
  cpf: string;
  rg: string | null;
  cnh: string | null;
  telefone: string | null;
  aj1: string | null;
  aj1rg: string | null;
  aj2: string | null;
  aj2rg: string | null;
  operacao: Operacao;
  transportadora: string | null;
  fornecedor: string | null;
  setor: string | null;
  doca: string | null;
  nf: string | null;
  agendamento: string | null;
  senha: string | null;
  lacres: "com" | "sem" | null;
  lacresEnt: string | null;
  lacresSai: string | null;
  obs: string | null;
  obsSai: string | null;
  status: Status;
  entrada: string; // ISO
  saida: string | null;
  libPor: string | null;
  libEm: string | null;
  libObs: string | null;
  ciencia: string | null;
  carretaFicou: boolean;
  bitremFicou: boolean;
  libRetPor: string | null;
  libRetEm: string | null;
  libRetObs: string | null;
  retiradaEm: string | null;
  retiradaCavalo: string | null;
  retiradaMotorista: string | null;
  retiradaLacres: string | null;
  retiradaObs: string | null;
  retiradaPor: string | null;
  regPor: string;
  saidaPor: string | null;
  editadoPor: string | null;
  editadoEm: string | null;
  exemplo: boolean;
  previstoId: string | null;
};

/** Corpo de POST /api/registros e PATCH /api/registros/[id]. */
export type EntradaInput = Partial<Record<CampoTexto, string>> & {
  clientId?: string; // obrigatorio no POST
  empresaId?: string; // porteiro de varias empresas: a do caminhao
  operacao: Operacao;
  lacres?: "com" | "sem" | "";
  entrada?: string; // ISO; vazio = agora
};

export type EmpresaDTO = {
  id: string;
  nome: string;
  slug: string;
  exigeLiberacao: boolean;
  setores: string[];
  regras: string[];
};

/** O que o motorista ve: sem CPF completo, RG, CNH, telefone, observacoes ou fotos. */
export type ComprovanteMotorista = Pick<
  RegistroDTO,
  | "id" | "placa" | "carreta" | "bitrem" | "motorista" | "operacao" | "transportadora" | "fornecedor" | "setor" | "doca" | "nf"
  | "status" | "entrada" | "saida" | "libPor" | "libEm" | "libObs" | "ciencia" | "exemplo"
  | "carretaFicou" | "bitremFicou" | "retiradaEm" | "retiradaCavalo"
>;

export type ConsultaMotorista = {
  empresa: EmpresaDTO; // a do registro mais recente (regras e ciencia)
  registros: (ComprovanteMotorista & { empresaNome: string })[]; // mais recente primeiro
};

export const dentro = (r: { status: Status }) => r.status !== "SAIU";

/** Pode registrar a saida do cavalo agora? */
export const podeSair = (r: { status: Status }, exigeLiberacao: boolean) =>
  r.status === "LIBERADO" || (r.status === "PATIO" && !exigeLiberacao);

/** Cavalo ja saiu e a carreta segue guardada no patio? */
export const guardada = (r: { status: Status }) => r.status === "CARRETA" || r.status === "CARRETA_LIBERADA";

/** Pode registrar a retirada da carreta guardada agora? (precisa de nova liberacao) */
export const podeRetirar = (r: { status: Status }, exigeLiberacao: boolean) =>
  r.status === "CARRETA_LIBERADA" || (r.status === "CARRETA" && !exigeLiberacao);

/** Placas que ficaram guardadas no patio quando o cavalo saiu. */
export const placasGuardadas = (r: { carreta: string | null; bitrem: string | null; carretaFicou: boolean; bitremFicou: boolean }) =>
  [r.carretaFicou && r.carreta, r.bitremFicou && r.bitrem].filter((p): p is string => !!p);

/** Corpo de POST /api/registros/[id]/saida */
export type SaidaInput = { lacresSai?: string; obsSai?: string; saida?: string; ficaram?: ("carreta" | "bitrem")[] };

/** Corpo de POST /api/registros/[id]/retirada */
export type RetiradaInput = { cavalo: string; motorista: string; lacres?: string; obs?: string; saida?: string };
