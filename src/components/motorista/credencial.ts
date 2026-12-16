// Credencial do motorista (CPF + placa) guardada neste aparelho e chamadas
// da API publica. Roda no navegador.
import { api } from "@/lib/api";
import type { ConsultaMotorista } from "@/lib/registro-tipos";

export type Credencial = { cpf: string; placa: string };

const CHAVE = "pm.motorista";
const SEM_CONEXAO = "Sem conexão agora. Tente de novo.";

export function lerCredencial(): Credencial | null {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) || "null");
    return v && typeof v.cpf === "string" && typeof v.placa === "string" ? v : null;
  } catch {
    return null;
  }
}

export function guardarCredencial(c: Credencial) {
  localStorage.setItem(CHAVE, JSON.stringify(c));
}

export function apagarCredencial() {
  localStorage.removeItem(CHAVE);
}

/** Falha de rede vira texto amigavel; erro do servidor passa como esta. */
async function chamar<T>(url: string, corpo: unknown): Promise<T> {
  try {
    return await api<T>(url, { body: corpo });
  } catch (e) {
    if (e instanceof TypeError) throw new Error(SEM_CONEXAO);
    throw e;
  }
}

export const consultar = (c: Credencial) => chamar<ConsultaMotorista>("/api/motorista/consulta", c);

export const registrarCiencia = (c: Credencial, id: string) =>
  chamar<ConsultaMotorista>("/api/motorista/ciencia", { ...c, id });
