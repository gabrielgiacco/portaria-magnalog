import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DIAS_PARADO,
  diasDesde,
  inicioAtividade,
  podeGanharAdmin,
  podePerderAdmin,
  porteiroParado,
  remocaoVencida,
  slugDe,
  validarCadastro,
  venceRemocao,
} from "../src/lib/acesso";

const DIA = 864e5;
const t0 = new Date("2026-12-01T12:00:00Z");
const depois = (dias: number) => new Date(t0.getTime() + dias * DIA);

test("no maximo 2 admins e nunca zero", () => {
  assert.equal(podeGanharAdmin(0), true);
  assert.equal(podeGanharAdmin(1), true);
  assert.equal(podeGanharAdmin(2), false);
  assert.equal(podePerderAdmin(1), false);
  assert.equal(podePerderAdmin(2), true);
});

test("remocao de admin vence em 7 dias", () => {
  const vence = venceRemocao(t0);
  assert.equal(vence.getTime(), depois(7).getTime());
  assert.equal(remocaoVencida({ venceEm: vence }, depois(6.99)), false);
  assert.equal(remocaoVencida({ venceEm: vence }, depois(7)), true);
});

test("porteiro parado conta da ultima atividade ou da aprovacao mais recente", () => {
  assert.equal(inicioAtividade(null, []), null);
  assert.equal(inicioAtividade(depois(2), [t0, null])!.getTime(), depois(2).getTime());
  assert.equal(inicioAtividade(t0, [depois(5), depois(3)])!.getTime(), depois(5).getTime());
  assert.equal(porteiroParado(null, depois(100)), false);
  assert.equal(porteiroParado(t0, depois(DIAS_PARADO - 0.01)), false);
  assert.equal(porteiroParado(t0, depois(DIAS_PARADO)), true);
});

test("dias desde", () => {
  assert.equal(diasDesde(null, t0), null);
  assert.equal(diasDesde(t0, depois(0.5)), 0);
  assert.equal(diasDesde(t0, depois(31.2)), 31);
});

test("slug da empresa sem acento", () => {
  assert.equal(slugDe("Golden Log Armazéns"), "golden-log-armazens");
  assert.equal(slugDe("  AGV / Logística  "), "agv-logistica");
  assert.equal(slugDe("!!!"), "empresa");
});

const ATIVAS = ["emp-magna", "emp-golden"];
const base = { nome: "João Silva", usuario: "Joao.Silva", senha: "segredo123" };

test("cadastro de escritorio: uma empresa", () => {
  const c = validarCadastro({ ...base, tipo: "ESCRITORIO", empresas: ["emp-magna"] }, ATIVAS);
  assert.deepEqual(c, { nome: "João Silva", usuario: "joao.silva", senha: "segredo123", funcao: "ESCRITORIO", empresas: ["emp-magna"], empresaNova: null });
  assert.throws(() => validarCadastro({ ...base, tipo: "ESCRITORIO", empresas: ATIVAS }, ATIVAS), /uma empresa/);
  assert.throws(() => validarCadastro({ ...base, tipo: "ESCRITORIO", empresas: [] }, ATIVAS), /uma empresa/);
});

test("cadastro de escritorio com empresa nova vira admin dela", () => {
  const c = validarCadastro({ ...base, tipo: "ESCRITORIO", empresas: [], empresaNova: "  Golden Log " }, ATIVAS);
  assert.equal(c.funcao, "ADMIN");
  assert.equal(c.empresaNova, "Golden Log");
  assert.deepEqual(c.empresas, []);
});

test("cadastro de porteiro: uma ou mais empresas ativas, sem empresa nova", () => {
  const c = validarCadastro({ ...base, tipo: "PORTARIA", empresas: ["emp-golden", "emp-magna", "emp-golden"] }, ATIVAS);
  assert.equal(c.funcao, "PORTARIA");
  assert.deepEqual(c.empresas, ["emp-golden", "emp-magna"]);
  assert.throws(() => validarCadastro({ ...base, tipo: "PORTARIA", empresas: [] }, ATIVAS), /Marque/);
  assert.throws(() => validarCadastro({ ...base, tipo: "PORTARIA", empresas: ["emp-x"] }, ATIVAS), /não encontrada/);
  assert.throws(() => validarCadastro({ ...base, tipo: "PORTARIA", empresas: [], empresaNova: "X" }, ATIVAS), /escritório/);
});

test("cadastro recusa dados invalidos", () => {
  assert.throws(() => validarCadastro({ ...base, nome: "J", tipo: "PORTARIA", empresas: ATIVAS }, ATIVAS), /nome/);
  assert.throws(() => validarCadastro({ ...base, usuario: "a b", tipo: "PORTARIA", empresas: ATIVAS }, ATIVAS), /Usuário/);
  assert.throws(() => validarCadastro({ ...base, senha: "123", tipo: "PORTARIA", empresas: ATIVAS }, ATIVAS), /senha/);
  assert.throws(() => validarCadastro({ ...base, tipo: "ADMIN", empresas: ATIVAS }, ATIVAS), /Escritório ou Portaria/);
  assert.throws(() => validarCadastro(null, ATIVAS), /nome/);
});
