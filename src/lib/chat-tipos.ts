import type { Funcao } from "@prisma/client";

export type MensagemDTO = {
  id: string;
  empresaId: string;
  texto: string;
  autorId: string;
  autorNome: string;
  autorFuncao: Funcao;
  criadoEm: string;
};

export type RespostaChat = { mensagens: MensagemDTO[]; aberto: boolean };

export const TEXTO_MAX = 1000;
