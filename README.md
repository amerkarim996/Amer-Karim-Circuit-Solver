# Amer Karim - Circuit Solver

Type a resistor network as an expression and get its equivalent resistance and the current at a given
voltage. `+` is series, `||` is parallel, and brackets group a sub-network. Every answer comes from
`lib.js`, the file the test suite runs.

Built by **Amer Karim**.

- Live page: https://amerkarim114-hab.github.io/Amer-Karim-Circuit-Solver/
- Source: https://github.com/amerkarim114-hab/Amer-Karim-Circuit-Solver

## Use

Open the page, type an expression such as `(10+20)||30`, set the voltage, and press احسب. Or call the
library:

```js
const S = require("./lib.js");
S.parse("10+20");        // 30      series
S.parse("10||10");       // 5       parallel
S.parse("(10+20)||30");  // 15      a group in parallel with one resistor
S.current(12, "6");      // 2       amps through 6 ohm at 12 V
```

## Grammar and precedence

```
expr   := series ("||" series)*
series := atom ("+" atom)*
atom   := number | "(" expr ")"
```

`+` binds before `||`, so `10+20||30` is `(10+20)||30` and `10||20+30` is `10||(20+30)`. Brackets
override that. Whitespace is ignored.

## Worked examples the tests assert

- `10+20+30` = **60 Ω**
- `10||10` = **5 Ω**, and `4||12` = **3 Ω**
- `2||2||2` = **0.6667 Ω** (parallel applied left to right)
- `(10+20)||30` = **15 Ω**
- `((1+1)||(2+2))+1` = **2.3333 Ω**
- `10+20||30` = **15 Ω** and `10||20+30` = **8.3333 Ω**, pinning the precedence
- `12 V` across `6 Ω` = **2 A**; `230 V` across `10+10` = **11.5 A**

## Refusals

`10+`, `(10`, `10)`, `10||`, `0`, `0+10`, `abc` and the empty string all throw with a reason
(`expected number at 3`, `missing )`, `resistance must be positive`, and so on) instead of returning a
wrong number. Zero and negative resistances are refused rather than silently producing a short or a
negative resistance.

## Tests

```bash
npm test          # node --test, 10 groups
node test.js      # the original quick check, kept and run in CI
```

Covered: series, parallel, three-way parallel, brackets and nesting, whitespace, the precedence rule
in both directions, current, every refusal, 300 seeded random cases checked against `a+b` and
`ab/(a+b)`, and an invariant that an equivalent resistance is positive and never more than the sum of
the numbers in the expression.

This repo needed no bug fix in the library; three of my own expectations were wrong at first (I
mis-added 30||30 as 20), the library was right, and the tests were corrected.

## Layout

```
index.html   the page: one expression box, a voltage, the result
lib.js       the parser and solver (browser global parse/current, or require in Node)
test/        node:test suite against lib.js
test.js      the original quick check, kept and run in CI
```

## Limits

- Positive resistances only, and a number must start with a digit (`.5` is refused, `0.5` works).
- `+` binds before `||`; write brackets if you mean the other grouping.
- No units in the expression, no tolerance bands, no voltage dividers or multi-source networks.
- It solves resistances, not general circuits: no Kirchhoff loop solve.

## License

MIT, Copyright (c) 2026 Amer Karim. See [LICENSE](LICENSE).