import { test } from "node:test";
import assert from "node:assert/strict";
import { placaN, placaValida } from "../src/lib/placa";
import { cpfF, cpfMask, cpfN, cpfOculto, cpfValido } from "../src/lib/cpf";

test("placaN limpa, sobe caixa e corta em 7", () => {
  assert.equal(placaN("abc-1d23"), "ABC1D23");
  assert.equal(placaN(" abc 1234 xyz"), "ABC1234");
  assert.equal(placaN(null), "");
});

test("placaValida aceita antiga e Mercosul, recusa o resto", () => {
  assert.ok(placaValida("ABC1234"));
  assert.ok(placaValida("abc1d23"));
  assert.ok(!placaValida("AB12345"));
  assert.ok(!placaValida("ABC12"));
});

test("cpf: digitos, formato, mascara e oculto", () => {
  assert.equal(cpfN("529.982.247-25"), "52998224725");
  assert.equal(cpfF("52998224725"), "529.982.247-25");
  assert.equal(cpfMask("5299822"), "529.982.2");
  assert.equal(cpfOculto("52998224725"), "***.982.247-**");
});

test("cpfValido confere os digitos verificadores", () => {
  assert.ok(cpfValido("529.982.247-25"));
  assert.ok(!cpfValido("529.982.247-26"));
  assert.ok(!cpfValido("111.111.111-11"));
  assert.ok(!cpfValido("123"));
});
