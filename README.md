# Amer Karim - Circuit Solver

A resistor network as a working page: write the circuit, get its equivalent resistance, and get the current,
voltage and power in every resistor once a supply voltage is chosen.

Every number on the page comes from `lib.js`, the same file the test suite runs.

- Live page: https://amerkarim996.github.io/Amer-Karim-Circuit-Solver/
- Source: https://github.com/amerkarim996/Amer-Karim-Circuit-Solver

## What it does

- **The network is written, not drawn**: `+` means in series and `|` means in parallel, with brackets where
  the order matters. `10 + 20` is two in series, `10 | 20` is two in parallel, `(10 + 20) | 30` is that pair
  across a third, and `((10 + 10) | 20) + 5` nests as far as the question does.
- **The equivalent resistance**: series adds, parallel adds reciprocals, and the parser is a small
  recursive descent one, so the answer is the one the brackets ask for rather than whatever order the
  numbers were typed in.
- **The whole circuit**: with a supply voltage it gives the total current, and one row per resistor with its
  resistance, the current through it, the voltage across it and the power it dissipates. The current is
  pushed down the tree the way it really flows: a series branch shares one current, a parallel branch shares
  one voltage and splits by conductance.
- **Labels left to right**: the resistors are named R1, R2, R3 in the order they appear, so the table can be
  read against the drawing.
- Refusals: an empty network, a missing operand, an unclosed or stray bracket, a character that is not part
  of the notation, a resistor of zero or negative resistance, and a supply voltage that is not positive.

## Run the tests

```bash
npm test
```

Eight groups cover series and parallel, the brackets deciding the order, a series circuit carrying one
current, a parallel circuit splitting it, a mixed network, the labels, what is refused, and the file defining
the global the page calls.

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`. One test loads the file in a bare context with no module, because Node takes the
`module.exports` path and would otherwise hide a broken browser global.

## Files

- `lib.js` - the parser, the equivalent resistance and the distribution of current, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/circuit.test.mjs` - the suite.

## License

MIT, Amer Karim.