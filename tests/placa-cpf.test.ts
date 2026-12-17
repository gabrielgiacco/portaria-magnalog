import { test } from "node:test";
import assert from "node:assert/strict";
import { placaMask, placaN, placaValida } from "../src/lib/placa";
import { cpfF, cpfMask, cpfN, cpfOculto, cpfValido } from "../src/lib/cpf";

test("placaN limpa, sobe caixa e corta em 7", () => {
  assert.equal(placaN("abc-1d23"), "ABC1D23");
  assert.equal(placaN(" abc 1234 xyz"), "ABC1234");
  assert.equal(placaN(null), "");
});

test("placaMask so deixa digitar os dois padroes (ABC1234 e ABC1D23)", () => {
  assert.equal(placaMask("abc1234"), "ABC1234");
  assert.equal(placaMask("abc-1d23"), "ABC1D23");
  // numero nas 3 primeiras posicoes e descartado
  assert.equal(placaMask("1A2B3C"), "ABC");
  // letra onde vai numero (4a, 6a e 7a posicoes) e descartada
  assert.equal(placaMask("ABCD1E2F3"), "ABC1E23");
  // nunca passa de 7
  assert.equal(placaMask("ABC1234567"), "ABC1234");
  // digitando aos poucos
  assert.equal(placaMask("AB"), "AB");
  assert.equal(placaMask("ABC1"), "ABC1");
  assert.equal(placaMask(""), "");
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
