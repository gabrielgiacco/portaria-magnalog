import { test } from "node:test";
import assert from "node:assert/strict";
import { preencherAgregado } from "../src/components/entrada/logica";
import { formVazio } from "../src/components/entrada/tipos";

const ag = { id: "a1", placa: "ABC1D23", motorista: "João da Silva", cpf: "52998224725", telefone: "(62) 99999-0000", ativo: true };

test("agregado preenche motorista, CPF formatado, telefone e transportadora", () => {
  const f = preencherAgregado({ ...formVazio(), placa: "ABC1D23" }, ag);
  assert.equal(f.motorista, "João da Silva");
  assert.equal(f.cpf, "529.982.247-25");
  assert.equal(f.telefone, "(62) 99999-0000");
  assert.equal(f.transportadora, "Agregado");
});

test("nao apaga o que o porteiro ja digitou", () => {
  const f = preencherAgregado({ ...formVazio(), placa: "ABC1D23", motorista: "Outro Motorista", transportadora: "Frota" }, ag);
  assert.equal(f.motorista, "Outro Motorista");
  assert.equal(f.transportadora, "Frota");
  assert.equal(f.cpf, "529.982.247-25");
});
