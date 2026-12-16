import { test } from "node:test";
import assert from "node:assert/strict";
import { noExpediente, linkWhatsapp, foneF } from "../src/lib/expediente";

// Horarios em Brasilia (UTC-3, sem horario de verao desde 2019)
const br = (iso: string) => new Date(`${iso}-03:00`);

test("aberto de segunda a sexta, das 8h ate antes das 18h (horario de Brasilia)", () => {
  assert.ok(noExpediente(br("2026-12-16T08:00:00"))); // quarta
  assert.ok(noExpediente(br("2026-12-16T12:30:00")));
  assert.ok(noExpediente(br("2026-12-16T17:59:59")));
  assert.ok(noExpediente(br("2026-12-14T09:00:00"))); // segunda
  assert.ok(noExpediente(br("2026-12-18T17:00:00"))); // sexta
});

test("fechado antes das 8h, a partir das 18h e no fim de semana", () => {
  assert.ok(!noExpediente(br("2026-12-16T07:59:59")));
  assert.ok(!noExpediente(br("2026-12-16T18:00:00")));
  assert.ok(!noExpediente(br("2026-12-16T23:30:00")));
  assert.ok(!noExpediente(br("2026-12-19T10:00:00"))); // sabado
  assert.ok(!noExpediente(br("2026-12-20T10:00:00"))); // domingo
});

test("usa o fuso de Brasilia, nao o do servidor (Vercel roda em UTC)", () => {
  // 20:30 UTC de quarta = 17:30 em Brasilia: aberto
  assert.ok(noExpediente(new Date("2026-12-16T20:30:00Z")));
  // 22:00 UTC de sexta = 19:00 em Brasilia: fechado
  assert.ok(!noExpediente(new Date("2026-12-18T22:00:00Z")));
  // 02:00 UTC de sabado = 23:00 de sexta em Brasilia: fechado
  assert.ok(!noExpediente(new Date("2026-12-19T02:00:00Z")));
});

test("link e formato do WhatsApp", () => {
  assert.equal(linkWhatsapp("5562992627447"), "https://wa.me/5562992627447");
  assert.equal(foneF("5562992627447"), "(62) 99262-7447");
});
