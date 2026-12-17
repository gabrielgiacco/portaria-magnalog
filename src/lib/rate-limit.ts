import { prisma } from "@/lib/prisma";

// Mesmo desenho do TMS (src/lib/login-rate-limit.ts): conta falhas no banco,
// porque contador em memoria nao sobrevive entre instancias da Vercel.

const JANELA_MIN = 15;

const LIMITES = {
  LOGIN: { porChave: 5, porIp: 20 },
  // CPF + placa e facil de chutar: limite apertado por IP
  MOTORISTA: { porChave: 5, porIp: 5 },
  // Criar conta: toda tentativa conta (gravada como falha), chave = IP
  CADASTRO: { porChave: 5, porIp: 5 },
} as const;

export type TipoTentativa = keyof typeof LIMITES;

export const MENSAGEM_BLOQUEIO = `Muitas tentativas. Aguarde ${JANELA_MIN} minutos e tente de novo.`;

export function extrairIp(headers: Headers | Record<string, unknown> | undefined): string {
  const get = (k: string): string => {
    if (!headers) return "";
    if (headers instanceof Headers) return headers.get(k) || "";
    const v = (headers as Record<string, unknown>)[k];
    return String((Array.isArray(v) ? v[0] : v) || "");
  };
  return get("x-forwarded-for").split(",")[0]?.trim() || get("x-real-ip") || "";
}

export async function bloqueado(tipo: TipoTentativa, chave: string, ip: string): Promise<boolean> {
  const desde = new Date(Date.now() - JANELA_MIN * 60_000);
  // Acertar zera a contagem daquela chave
  const ultimoOk = await prisma.tentativa.findFirst({
    where: { tipo, chave, sucesso: true, criadoEm: { gte: desde } },
    orderBy: { criadoEm: "desc" },
    select: { criadoEm: true },
  });
  const inicio = ultimoOk?.criadoEm ?? desde;
  const [porChave, porIp] = await Promise.all([
    prisma.tentativa.count({ where: { tipo, chave, sucesso: false, criadoEm: { gt: inicio } } }),
    ip ? prisma.tentativa.count({ where: { tipo, ip, sucesso: false, criadoEm: { gte: desde } } }) : 0,
  ]);
  return porChave >= LIMITES[tipo].porChave || porIp >= LIMITES[tipo].porIp;
}

export async function registrarTentativa(tipo: TipoTentativa, chave: string, ip: string, sucesso: boolean) {
  await prisma.tentativa.create({ data: { tipo, chave, ip, sucesso } });
}
