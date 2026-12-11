import assert from "node:assert/strict";
import test from "node:test";

import {
  MODELO_POR_DEFECTO,
  modeloRetirado,
  modeloVigente,
  razonaAntesDeEscribir,
  TECHO_RESPUESTA,
  TECHO_RESPUESTA_RAZONADOR,
  techoDelModelo,
} from "../src/lib/modelos-ia.ts";

test("la familia gpt-5 y las o razonan", () => {
  for (const modelo of ["gpt-5", "gpt-5-mini", "gpt-5.1", "gpt-6.2-sol", "o3", "o4-mini"]) {
    assert.equal(razonaAntesDeEscribir(modelo), true, modelo);
  }
});

test("el GPT-5 retirado se reemplaza sin modificar las demás elecciones", () => {
  assert.equal(modeloVigente("gpt-5"), MODELO_POR_DEFECTO);
  assert.equal(modeloVigente("gpt-5-2025-08-07"), MODELO_POR_DEFECTO);
  assert.equal(modeloVigente(null), MODELO_POR_DEFECTO);
  assert.equal(modeloVigente("gpt-4.1"), "gpt-4.1");
  assert.equal(modeloVigente("gpt-5.1"), "gpt-5.1");
});

test("el selector excluye modelos retirados sin ocultar otras versiones", () => {
  for (const modelo of ["gpt-5", "gpt-5-2025-08-07", "gpt-5-mini", "gpt-5-nano", "gpt-5-pro"]) {
    assert.equal(modeloRetirado(modelo), true);
  }
  for (const modelo of ["gpt-5.1", "gpt-5.4-mini", "gpt-6.2-sol"]) {
    assert.equal(modeloRetirado(modelo), false);
  }
});

test("los que escriben directo no razonan", () => {
  for (const modelo of ["gpt-4o", "gpt-4o-mini", "gpt-4.1"]) {
    assert.equal(razonaAntesDeEscribir(modelo), false, modelo);
  }
});

test("gpt-5-chat empieza igual que la familia pero no razona", () => {
  // Es el que rechaza `reasoning_effort`: mandárselo deja al agente mudo.
  assert.equal(razonaAntesDeEscribir("gpt-5-chat-latest"), false);
});

test("el nombre se compara sin espacios ni mayúsculas", () => {
  assert.equal(razonaAntesDeEscribir("  GPT-5  "), true);
});

test("al razonador se le da más techo, porque de ahí sale lo que piensa", () => {
  assert.equal(techoDelModelo("gpt-5"), TECHO_RESPUESTA_RAZONADOR);
  assert.equal(techoDelModelo("gpt-4o"), TECHO_RESPUESTA);
  assert.ok(TECHO_RESPUESTA_RAZONADOR > TECHO_RESPUESTA);
});
