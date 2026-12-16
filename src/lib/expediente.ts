// Horario do chat: segunda a sexta, das 8h ate antes das 18h, no horario de
// Brasilia. Vale no servidor (que barra o envio) e no aparelho (que mostra o
// aviso). Feriados nao entram.

const ABRE = 8;
const FECHA = 18;

const fmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Sao_Paulo",
  weekday: "short",
  hour: "numeric",
  hourCycle: "h23",
});

export function noExpediente(d: Date = new Date()): boolean {
  const p = Object.fromEntries(fmt.formatToParts(d).map((x) => [x.type, x.value]));
  if (p.weekday === "Sat" || p.weekday === "Sun") return false;
  const h = Number(p.hour);
  return h >= ABRE && h < FECHA;
}

export const HORARIO_CHAT = "segunda a sexta, das 8h às 18h";

// Fora do horario, o chat manda chamar no WhatsApp
export const CONTATOS_WHATSAPP = [
  { nome: "Gabriel", numero: "5562992627447" },
  { nome: "Ricardo", numero: "5562991406563" },
];

export const linkWhatsapp = (numero: string) => `https://wa.me/${numero}`;

/** "5562992627447" -> "(62) 99262-7447" */
export const foneF = (numero: string) => numero.slice(2).replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3");
