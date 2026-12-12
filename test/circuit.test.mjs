import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const C = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);

test("series and parallel resistances", () => {
  close(C.equivalentResistance("10 + 20"), 30);
  close(C.equivalentResistance("10 | 20"), 200 / 30);
  close(C.equivalentResistance("5 | 5 | 5"), 5 / 3);
  close(C.equivalentResistance("1 + 2 + 3"), 6);
});

test("brackets decide the order", () => {
  close(C.equivalentResistance("(10 + 20) | 30"), 15);
  close(C.equivalentResistance("10 + (20 | 20)"), 20);
  close(C.equivalentResistance("(10 | 10) + (10 | 10)"), 10);
  close(C.equivalentResistance("((10 + 10) | 20) + 5"), 15);
});

test("a series circuit carries one current", () => {
  const answer = C.solve("10 + 20", 30);
  close(answer.resistance, 30);
  close(answer.current, 1);
  close(answer.power, 30);
  assert.equal(answer.rows.length, 2);
  assert.deepEqual(answer.rows.map((r) => r.label), ["R1", "R2"]);
  close(answer.rows[0].voltage, 10);
  close(answer.rows[1].voltage, 20);
  close(answer.rows[0].power, 10);
  close(answer.rows[1].power, 20);
});

test("a parallel circuit splits the current by conductance", () => {
  const answer = C.solve("10 | 20", 20);
  close(answer.resistance, 200 / 30);
  close(answer.current, 3);
  close(answer.rows[0].current, 2);
  close(answer.rows[1].current, 1);
  close(answer.rows[0].voltage, 20);
  close(answer.rows[1].voltage, 20);
  close(answer.rows[0].power, 40);
  close(answer.rows[1].power, 20);
});

test("a mixed network, with the current shared at the junction", () => {
  const answer = C.solve("10 + (20 | 20)", 30);
  close(answer.resistance, 20);
  close(answer.current, 1.5);
  close(answer.rows[0].current, 1.5);
  close(answer.rows[1].current, 0.75);
  close(answer.rows[2].current, 0.75);
  close(answer.rows[0].voltage, 15);
  close(answer.rows[1].voltage, 15);
});

test("the labels run left to right through the whole circuit", () => {
  const answer = C.solve("(10 + 10) | 5", 10);
  assert.deepEqual(answer.rows.map((r) => r.label), ["R1", "R2", "R3"]);
  assert.deepEqual(answer.rows.map((r) => r.resistance), [10, 10, 5]);
  close(answer.resistance, 4);
  close(answer.rows[0].current, 0.5);
  close(answer.rows[2].current, 2);
});

test("what is refused", () => {
  assert.throws(() => C.equivalentResistance(""), /اكتب الدائرة/);
  assert.throws(() => C.equivalentResistance("10 +"), /ناقصة/);
  assert.throws(() => C.equivalentResistance("(10 + 20"), /قوس مفتوح/);
  assert.throws(() => C.equivalentResistance("10 + 20)"), /زيادة/);
  assert.throws(() => C.equivalentResistance("10 & 20"), /مش مفهوم/);
  assert.throws(() => C.equivalentResistance("0 + 5"), /أكبر من صفر/);
  assert.throws(() => C.solve("10 + 10", 0), /الجهد/);
});

test("the file defines the global the page calls, with no module in sight", () => {
  const source = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const context = vm.createContext({});
  vm.runInContext(source, context);
  assert.equal(typeof context.CircuitSolver, "object");
  assert.equal(context.CircuitSolver.equivalentResistance("10 + 20"), 30);
});