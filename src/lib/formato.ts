// Datas e duracoes no formato da guarita. Roda no navegador (fuso do aparelho).

const pad = (n: number) => String(n).padStart(2, "0");
const d = (v: string | number | Date) => (v instanceof Date ? v : new Date(v));

/** 14:05 */
export const fT = (v: string | number | Date) => `${pad(d(v).getHours())}:${pad(d(v).getMinutes())}`;
/** 16/12 */
export const fD = (v: string | number | Date) => `${pad(d(v).getDate())}/${pad(d(v).getMonth() + 1)}`;
/** 16/12/2026 */
export const fDY = (v: string | number | Date) => `${fD(v)}/${d(v).getFullYear()}`;
/** 16/12/2026 14:05 */
export const fDT = (v: string | number | Date) => `${fDY(v)} ${fT(v)}`;

/** 45 min · 2h · 2h 05min */
export function fDur(ms: number): string {
  if (!(ms >= 0)) return "—";
  const m = Math.round(ms / 60000);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return `${h}h${m % 60 ? ` ${pad(m % 60)}min` : ""}`;
}

/** Valor para <input type="datetime-local"> */
export const paraInput = (v: string | number | Date) =>
  `${d(v).getFullYear()}-${pad(d(v).getMonth() + 1)}-${pad(d(v).getDate())}T${fT(v)}`;

/** Mesmo dia do calendario local? */
export const mesmoDia = (a: string | number | Date, b: string | number | Date) => fDY(a) === fDY(b);
