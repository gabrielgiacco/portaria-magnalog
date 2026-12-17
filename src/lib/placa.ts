// Placa brasileira: antiga (ABC1234) ou Mercosul (ABC1D23).

/** Maiusculas, so letras e numeros, no maximo 7 caracteres. */
export function placaN(v: unknown): string {
  return String(v ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 7);
}

// O que cabe em cada posicao: 3 letras, 1 numero, letra (Mercosul) ou numero (antiga), 2 numeros
const POSICOES = [/[A-Z]/, /[A-Z]/, /[A-Z]/, /\d/, /[A-Z0-9]/, /\d/, /\d/];

/**
 * Mascara para os campos de placa: o caractere que nao cabe na posicao
 * seguinte e descartado, entao so da para digitar ABC1234 ou ABC1D23.
 * (Busca usa placaN, que aceita trecho parcial como "1D23".)
 */
export function placaMask(v: unknown): string {
  let s = "";
  for (const c of String(v ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "")) {
    if (s.length < 7 && POSICOES[s.length].test(c)) s += c;
  }
  return s;
}

export const PLACA_RE =/^[A-Z]{3}\d[A-Z0-9]\d{2}$/;

export function placaValida(v: unknown): boolean {
  return PLACA_RE.test(placaN(v));
}
