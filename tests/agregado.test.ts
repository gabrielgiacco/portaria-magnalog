import { test } from "node:test";
import assert from "node:assert/strict";
import { lerAgregado } from "../src/lib/agregado";

test("normaliza placa, CPF e telefone de um cadastro valido", () => {
  const r = lerAgregado({ placa: "abc-1d23", motorista: "  João da Silva ", cpf: "529.982.247-25", telefone: " (62) 99999-0000 " });
  assert.deepEqual(r, {
    ok: true,
    dados: { placa: "ABC1D23", motorista: "João da Silva", cpf: "52998224725", telefone: "(62) 99999-0000" },
  });
});

test("telefone e opcional e vazio vira null", () => {
  const r = lerAgregado({ placa: "ABC1234", motorista: "Ana", cpf: "52998224725" });
  assert.equal(r.ok && r.dados.telefone, null);
});

test("recusa placa, nome curto e CPF invalido, nessa ordem", () => {
  assert.deepEqual(lerAgregado({ placa: "AB12", motorista: "Ana", cpf: "52998224725" }), {
    ok: false,
    erro: "Informe a placa completa do cavalo (7 caracteres).",
  });
  assert.deepEqual(lerAgregado({ placa: "ABC1234", motorista: "A", cpf: "52998224725" }), {
    ok: false,
    erro: "Informe o nome do motorista.",
  });
  assert.deepEqual(lerAgregado({ placa: "ABC1234", motorista: "Ana", cpf: "52998224726" }), {
    ok: false,
    erro: "CPF inválido — confira os números.",
  });
});

test("corpo vazio ou nulo nao quebra", () => {
  assert.equal(lerAgregado(null).ok, false);
  assert.equal(lerAgregado({}).ok, false);
});
