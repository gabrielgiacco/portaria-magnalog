// Formato do registro que trafega entre a API e as telas. Sem import do
// Prisma em runtime: este arquivo roda no navegador.

export type Operacao = "DESCARGA" | "COLETA";
export type Status = "PATIO" | "LIBERADO" | "SAIU";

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
  operacao: Operacao;
  lacres?: "com" | "sem" | "";
  entrada?: string; // ISO; vazio = agora
};

export type EmpresaDTO = {
  nome: string;
  slug: string;
  exigeLiberacao: boolean;
  setores: string[];
  regras: string[];
};

/** O que o motorista ve: sem CPF completo, RG, CNH, telefone, observacoes ou fotos. */
export type ComprovanteMotorista = Pick<
  RegistroDTO,
  "id" | "placa" | "motorista" | "operacao" | "transportadora" | "fornecedor" | "setor" | "doca" | "nf" | "status" | "entrada" | "saida" | "libPor" | "libEm" | "libObs" | "ciencia" | "exemplo"
>;

export type ConsultaMotorista = {
  empresa: EmpresaDTO;
  registros: ComprovanteMotorista[]; // mais recente primeiro
};

export const dentro = (r: { status: Status }) => r.status !== "SAIU";

/** Pode registrar a saida agora? */
export const podeSair = (r: { status: Status }, exigeLiberacao: boolean) =>
  r.status === "LIBERADO" || (r.status === "PATIO" && !exigeLiberacao);
