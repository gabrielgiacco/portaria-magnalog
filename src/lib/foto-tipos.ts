import type { TipoFoto } from "@prisma/client";

export type FotoDTO = { id: string; tipo: TipoFoto; criadoEm: string; url: string; naSaida: boolean };

export const TIPOS_FOTO: { valor: TipoFoto; rotulo: string }[] = [
  { valor: "PLACA", rotulo: "Placa" },
  { valor: "LACRE", rotulo: "Lacre" },
  { valor: "BAU", rotulo: "Baú" },
  { valor: "OUTRA", rotulo: "Outra" },
];

export const NOME_TIPO_FOTO = Object.fromEntries(TIPOS_FOTO.map((t) => [t.valor, t.rotulo])) as Record<TipoFoto, string>;

// A foto e reduzida no celular (~300 KB); acima disto o envio e recusado
export const FOTO_MAX_BYTES = 3 * 1024 * 1024;
// Fotos por registro, para nenhum aparelho encher o bucket por engano
export const FOTOS_MAX_POR_REGISTRO = 20;
