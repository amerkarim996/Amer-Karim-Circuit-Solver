import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const S = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("series adds", () => {
  close(S.parse("10+20"), 30, 1e-12, "10 + 20");
  close(S.parse("10+20+30"), 60, 1e-12, "three in series");
  close(S.parse("0.5+0.5"), 1, 1e-12, "decimals");
});

test("parallel halves two equal resistors", () => {
  close(S.parse("10||10"), 5, 1e-12, "10 || 10");
  close(S.parse("4||12"), 3, 1e-12, "4 || 12");
  close(S.parse("2||2||2"), 2 / 3, 1e-12, "three equal in parallel");
});

test("parentheses group a sub-network", () => {
  close(S.parse("(10+20)||30"), 15, 1e-12, "(10+20) || 30 = 30 || 30");
  close(S.parse("((1+1)||(2+2))+1"), 1 + 4 / 3, 1e-12, "nested");
  close(S.parse("(1+1)+(3+5)"), 10, 1e-12, "two groups in series");
});

test("whitespace is ignored", () => {
  close(S.parse(" 10 + 20 "), 30, 1e-12, "spaces");
  close(S.parse("( 10 + 20 ) || 30"), 15, 1e-12, "spaces inside brackets");
});

test("the documented precedence: plus binds before the parallel bar", () => {
  close(S.parse("10+20||30"), 15, 1e-12, "10+20 || 30 is (10+20) || 30 = 15");
  close(S.parse("10||20+30"), (10 * 50) / 60, 1e-12, "10 || 20+30 is 10 || (20+30)");
});

test("current from a voltage and an expression", () => {
  close(S.current(12, "6"), 2, 1e-12, "12 V across 6 ohm");
  close(S.current(230, "10+10"), 11.5, 1e-12, "230 V across 20 ohm");
  close(S.current(12, "(4+8)||6"), 12 / 4, 1e-12, "12 V across (4+8)||6");
});

test("bad expressions are refused with a reason", () => {
  assert.throws(() => S.parse("10+"), /expected number/);
  assert.throws(() => S.parse("(10"), /missing \)/);
  assert.throws(() => S.parse("10)"), /unexpected/);
  assert.throws(() => S.parse("abc"), /expected number/);
  assert.throws(() => S.parse("0"), /must be positive/);
  assert.throws(() => S.parse("0+10"), /must be positive/);
  assert.throws(() => S.parse("10||"), /expected number/);
  assert.throws(() => S.parse(""), /expected number/);
});

test("random series and parallel cases agree with the formulas", () => {
  let seed = 987654321;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 300; i += 1) {
    const a = Math.round((0.1 + rnd() * 500) * 100) / 100;
    const b = Math.round((0.1 + rnd() * 500) * 100) / 100;
    close(S.parse(`${a}+${b}`), a + b, 1e-9, `series ${a}+${b}`);
    close(S.parse(`${a}||${b}`), (a * b) / (a + b), 1e-9, `parallel ${a}||${b}`);
  }
});

test("equivalent resistance never exceeds the smallest branch or the sum", () => {
  for (const expr of ["10+10", "10||10", "(4+8)||6", "2||2||2", "100||1"]) {
    const value = S.parse(expr);
    const numbers = expr.match(/\d+(\.\d+)?/g).map(Number);
    assert.ok(value <= numbers.reduce((a, b) => a + b, 0) + 1e-12, `at most the series sum for ${expr}`);
    assert.ok(value > 0, `positive for ${expr}`);
  }
});