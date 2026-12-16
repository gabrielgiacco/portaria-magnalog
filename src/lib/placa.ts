// Placa brasileira: antiga (ABC1234) ou Mercosul (ABC1D23).

/** Maiusculas, so letras e numeros, no maximo 7 caracteres. */
export function placaN(v: unknown): string {
  return String(v ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 7);
}

export const PLACA_RE = /^[A-Z]{3}\d[A-Z0-9]\d{2}$/;

export function placaValida(v: unknown): boolean {
  return PLACA_RE.test(placaN(v));
}
