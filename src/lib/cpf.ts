/** So os digitos, no maximo 11. */
export function cpfN(v: unknown): string {
  return String(v ?? "")
    .replace(/\D/g, "")
    .slice(0, 11);
}

/** 12345678901 -> 123.456.789-01 (so quando completo). */
export function cpfF(v: unknown): string {
  const c = cpfN(v);
  return c.length === 11 ? `${c.slice(0, 3)}.${c.slice(3, 6)}.${c.slice(6, 9)}-${c.slice(9)}` : c;
}

/** Mascara progressiva enquanto a pessoa digita. */
export function cpfMask(v: unknown): string {
  return cpfN(v)
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
}

/** Mostra so o miolo: ***.456.789-** */
export function cpfOculto(v: unknown): string {
  const c = cpfN(v);
  return c.length === 11 ? `***.${c.slice(3, 6)}.${c.slice(6, 9)}-**` : "***";
}

/** Confere os digitos verificadores: pega CPF digitado errado na guarita. */
export function cpfValido(v: unknown): boolean {
  const c = cpfN(v);
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
  const dv = (n: number) => {
    let s = 0;
    for (let i = 0; i < n; i++) s += Number(c[i]) * (n + 1 - i);
    const r = (s * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return dv(9) === Number(c[9]) && dv(10) === Number(c[10]);
}
