import { test } from "node:test";
import assert from "node:assert/strict";
import { desfazerAuto, escolherMotorista, preencherPlaca } from "../src/components/entrada/logica";
import { formVazio } from "../src/components/entrada/tipos";
import type { DadosPlaca, MotoristaConhecido } from "../src/lib/placa-conhecida";

const ana: MotoristaConhecido = { motorista: "Ana Souza", cpf: "52998224725", rg: "123", cnh: null, telefone: "(62) 9", agregado: false, ultima: "2026-12-15T10:00:00.000Z" };
const beto: MotoristaConhecido = { ...ana, motorista: "Beto Lima", cpf: "12345678909", rg: null, telefone: null };
const veiculo = { carreta: "CAR1R01", bitrem: null, transportadora: "Frota X" };
const base = { ...formVazio(), placa: "ABC1D23" };

test("um motorista so: preenche veiculo e motorista, CPF formatado", () => {
  const r = preencherPlaca(base, { veiculo, motoristas: [ana], agregado: null });
  assert.equal(r.form.motorista, "Ana Souza");
  assert.equal(r.form.cpf, "529.982.247-25");
  assert.equal(r.form.carreta, "CAR1R01");
  assert.equal(r.form.transportadora, "Frota X");
  assert.equal(r.escolhido, "52998224725");
});

test("varios motoristas: preenche so o veiculo e espera a escolha", () => {
  const r = preencherPlaca(base, { veiculo, motoristas: [ana, beto], agregado: null });
  assert.equal(r.form.motorista, "");
  assert.equal(r.form.carreta, "CAR1R01");
  assert.equal(r.escolhido, null);
});

test("nao apaga o que o porteiro ja digitou", () => {
  const r = preencherPlaca({ ...base, motorista: "Digitado", transportadora: "Minha" }, { veiculo, motoristas: [ana], agregado: null });
  assert.equal(r.form.motorista, "Digitado");
  assert.equal(r.form.transportadora, "Minha");
  assert.equal(r.form.cpf, "529.982.247-25");
});

test("escolher outro motorista troca os dados; Outro motorista limpa", () => {
  const p = preencherPlaca(base, { veiculo, motoristas: [ana], agregado: null } as DadosPlaca);
  const b = escolherMotorista(p.form, beto, p.auto);
  assert.equal(b.form.motorista, "Beto Lima");
  assert.equal(b.form.rg, "");
  assert.equal(b.form.carreta, "CAR1R01");
  const o = escolherMotorista(b.form, null, b.auto);
  assert.equal(o.form.motorista, "");
  assert.equal(o.form.cpf, "");
  assert.equal(o.auto.motorista, undefined);
});

test("placa trocada desfaz so o preenchido sozinho que nao foi mexido", () => {
  const p = preencherPlaca(base, { veiculo, motoristas: [ana], agregado: null });
  const mexido = { ...p.form, telefone: "(62) 8888-0000", placa: "XYZ9876" };
  const d = desfazerAuto(mexido, p.auto);
  assert.equal(d.motorista, "");
  assert.equal(d.carreta, "");
  assert.equal(d.telefone, "(62) 8888-0000");
  assert.equal(d.placa, "XYZ9876");
});
