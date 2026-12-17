import { SENHA_MIN, USUARIO_RE } from "@/lib/usuarios";

// Regras de acesso da portaria compartilhada, sem banco (testadas em tests/acesso.test.ts).

export const MAX_ADMINS = 2;
export const PRAZO_REMOCAO_DIAS = 7;
export const DIAS_PARADO = 30;

const DIA_MS = 864e5;

/** Cabe mais um admin na empresa? */
export const podeGanharAdmin = (admins: number) => admins < MAX_ADMINS;
/** A empresa continua com admin se um deixar de ser? */
export const podePerderAdmin = (admins: number) => admins > 1;

export const venceRemocao = (pedidoEm: Date) => new Date(pedidoEm.getTime() + PRAZO_REMOCAO_DIAS * DIA_MS);
export const remocaoVencida = (r: { venceEm: Date }, agora: Date) => agora.getTime() >= r.venceEm.getTime();

export function diasDesde(d: Date | null, agora: Date): number | null {
  return d ? Math.floor((agora.getTime() - d.getTime()) / DIA_MS) : null;
}

/**
 * De quando conta a inatividade do porteiro: o ultimo registro dele ou a
 * aprovacao mais recente (quem acabou de ser aprovado nao nasce parado).
 */
export function inicioAtividade(ultimoRegistroEm: Date | null, aprovacoes: (Date | null)[]): Date | null {
  const datas = [ultimoRegistroEm, ...aprovacoes].filter((d): d is Date => !!d);
  return datas.length ? new Date(Math.max(...datas.map((d) => d.getTime()))) : null;
}

export function porteiroParado(inicio: Date | null, agora: Date): boolean {
  return !!inicio && agora.getTime() - inicio.getTime() >= DIAS_PARADO * DIA_MS;
}

export function slugDe(nome: string): string {
  const s = nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");
  return s || "empresa";
}

/** Situacao do porteiro em cada empresa (tela Minha conta). */
export type SituacaoEmpresa = { id: string; nome: string; status: "APROVADO" | "PENDENTE" | "RECUSADO" | "REMOVIDO" | "SUSPENSO" | null };

export type Cadastro = {
  nome: string;
  usuario: string;
  senha: string;
  funcao: "ADMIN" | "ESCRITORIO" | "PORTARIA";
  empresas: string[];
  /** Empresa que ainda nao existe: quem pede vira o admin dela, depois do dono aprovar */
  empresaNova: string | null;
};

/** Valida o formulario de "Criar conta". Lanca Error com a mensagem para a tela. */
export function validarCadastro(entrada: unknown, empresasAtivas: string[]): Cadastro {
  const b = (entrada && typeof entrada === "object" ? entrada : {}) as Record<string, unknown>;
  const nome = String(b.nome ?? "").trim().replace(/\s+/g, " ");
  const usuario = String(b.usuario ?? "").trim().toLowerCase();
  const senha = String(b.senha ?? "");
  const tipo = b.tipo;
  const empresas = Array.from(new Set((Array.isArray(b.empresas) ? b.empresas : []).map(String)));
  const empresaNova = String(b.empresaNova ?? "").trim().replace(/\s+/g, " ") || null;

  if (nome.length < 2 || nome.length > 80) throw new Error("Informe o nome completo.");
  if (!USUARIO_RE.test(usuario)) throw new Error("Usuário: 3 a 30 caracteres, só letras minúsculas, números, ponto, hífen ou _.");
  if (senha.length < SENHA_MIN || senha.length > 100) throw new Error(`A senha precisa de pelo menos ${SENHA_MIN} caracteres.`);
  if (tipo !== "ESCRITORIO" && tipo !== "PORTARIA") throw new Error("Escolha Escritório ou Portaria.");
  if (empresas.some((e) => !empresasAtivas.includes(e))) throw new Error("Empresa não encontrada. Atualize a página.");

  if (tipo === "PORTARIA") {
    if (empresaNova) throw new Error("Empresa nova só pode ser pedida por quem é do escritório.");
    if (!empresas.length) throw new Error("Marque ao menos uma empresa que você atende.");
    return { nome, usuario, senha, funcao: "PORTARIA", empresas, empresaNova: null };
  }
  if (empresaNova) {
    if (empresaNova.length < 2 || empresaNova.length > 60) throw new Error("Nome da empresa: de 2 a 60 caracteres.");
    return { nome, usuario, senha, funcao: "ADMIN", empresas: [], empresaNova };
  }
  if (empresas.length !== 1) throw new Error("Escolha uma empresa: a que você trabalha.");
  return { nome, usuario, senha, funcao: "ESCRITORIO", empresas, empresaNova: null };
}
