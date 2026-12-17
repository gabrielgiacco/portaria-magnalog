import { test } from "node:test";
import assert from "node:assert/strict";
import { comecaPrimeiro, juntarMotoristas, juntarPlacas, montarDadosPlaca, semAcento } from "../src/lib/placa-conhecida";

const reg = (cpf: string, motorista: string, dia: number, extra = {}) => ({
  cpf, motorista, rg: `RG${cpf}`, cnh: null, telefone: null,
  carreta: "CAR1R01", bitrem: null, transportadora: "Frota X",
  entrada: new Date(2026, 11, dia), ...extra,
});
const ag = { id: "a1", placa: "ABC1D23", motorista: "Wellington", cpf: "111", telefone: "(62) 9", ativo: true };

test("um motorista por CPF, do mais recente ao mais antigo", () => {
  const d = montarDadosPlaca([reg("222", "Ana", 15), reg("333", "Beto", 10), reg("222", "Ana Velha", 5)], null);
  assert.deepEqual(d.motoristas.map((m) => m.motorista), ["Ana", "Beto"]);
  assert.equal(d.veiculo?.carreta, "CAR1R01");
  assert.equal(d.veiculo?.transportadora, "Frota X");
});

test("agregado autorizado vem primeiro e pega RG da ultima entrada dele", () => {
  const d = montarDadosPlaca([reg("222", "Ana", 15), reg("111", "Wellington", 12)], ag);
  assert.deepEqual(d.motoristas.map((m) => m.motorista), ["Wellington", "Ana"]);
  assert.equal(d.motoristas[0].agregado, true);
  assert.equal(d.motoristas[0].rg, "RG111");
  assert.equal(d.motoristas[0].telefone, "(62) 9");
  assert.equal(d.veiculo?.transportadora, "Agregado");
});

test("agregado bloqueado nao entra na lista", () => {
  const d = montarDadosPlaca([], { ...ag, ativo: false });
  assert.deepEqual(d.motoristas, []);
  assert.equal(d.veiculo, null);
  assert.equal(d.agregado?.ativo, false);
});

test("placa nunca vista: nada conhecido", () => {
  assert.deepEqual(montarDadosPlaca([], null), { veiculo: null, motoristas: [], agregado: null });
});

test("sugestao de placas: agregado primeiro, sem repetir, motorista mais recente", () => {
  const l = juntarPlacas(
    [{ placa: "FGH1A23", motorista: "Wellington Souza", ativo: true }, { placa: "FZZ0000", motorista: "Bloq", ativo: false }],
    [{ placa: "FAB1234", motorista: "Ana" }, { placa: "FGH1A23", motorista: "Outro" }, { placa: "FAB1234", motorista: "Velho" }],
  );
  assert.deepEqual(l, [
    { placa: "FGH1A23", motorista: "Wellington Souza", agregado: true },
    { placa: "FAB1234", motorista: "Ana", agregado: false },
  ]);
});

test("sugestao de motoristas por nome junta agregados e registros por CPF", () => {
  const l = juntarMotoristas([ag], [reg("222", "Wellington Vieira", 15), reg("111", "Wellington", 12)]);
  assert.deepEqual(l.map((m) => [m.motorista, m.agregado]), [["Wellington", true], ["Wellington Vieira", false]]);
});

test("busca por nome ignora acento e poe primeiro quem comeca com o termo", () => {
  assert.equal(semAcento(" Sérgio JOÃO "), "sergio joao");
  const l = comecaPrimeiro(["Maria Wanda", "Wellington Souza", "Ana Wilma", "Wagner"], (s) => s, "w");
  assert.deepEqual(l, ["Wellington Souza", "Wagner", "Maria Wanda", "Ana Wilma"]);
});
