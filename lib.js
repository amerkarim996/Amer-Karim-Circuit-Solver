// Amer Karim Circuit Solver - a network written as series and parallel groups, its equivalent resistance,
// and the current and power in every resistor (no DOM)
(function (root) {
  'use strict';

  // A network is written with + for series and | for parallel, and brackets where the order matters:
  // "10 + 20" is two in series, "10 | 20" is two in parallel, "(10 + 20) | 30" is that pair across a third.
  function tokenise(text) {
    var s = String(text === undefined || text === null ? '' : text).trim();
    if (!s) throw new Error('اكتب الدائرة، مثلاً 10 + (20 | 30)');
    var tokens = [];
    var i = 0;
    while (i < s.length) {
      var ch = s.charAt(i);
      if (ch === ' ' || ch === '\t') { i++; continue; }
      if (ch === '+' || ch === '|' || ch === '(' || ch === ')') { tokens.push(ch); i++; continue; }
      var m = /^[0-9]*\.?[0-9]+/.exec(s.slice(i));
      if (!m) throw new Error('حرف مش مفهوم في الدائرة: ' + ch);
      tokens.push({ number: Number(m[0]) });
      i += m[0].length;
    }
    return tokens;
  }

  // A small recursive descent parser: sums of products of numbers and bracketed groups.
  function parse(text) {
    var tokens = tokenise(text);
    var at = 0;

    function peek() { return tokens[at]; }

    function expression() {
      var node = product();
      while (peek() === '+') {
        at++;
        node = { op: 'series', children: [node, product()] };
      }
      return node;
    }

    function product() {
      var node = factor();
      while (peek() === '|') {
        at++;
        node = { op: 'parallel', children: [node, factor()] };
      }
      return node;
    }

    function factor() {
      var token = peek();
      if (token === undefined) throw new Error('الدائرة ناقصة');
      if (token === '(') {
        at++;
        var inner = expression();
        if (peek() !== ')') throw new Error('قوس مفتوح ومش مقفول');
        at++;
        return inner;
      }
      if (token === ')') throw new Error('قوس مقفول من غير فتح');
      if (typeof token === 'object') {
        at++;
        if (!isFinite(token.number) || token.number <= 0) {
          throw new Error('المقاومة لازم تكون أكبر من صفر');
        }
        return { op: 'resistor', resistance: token.number };
      }
      throw new Error('الدائرة فيها ' + token + ' في مكان مش صح');
    }

    var tree = expression();
    if (at !== tokens.length) throw new Error('الدائرة فيها زيادة في الآخر');
    return tree;
  }

  function resistanceOf(node) {
    if (node.op === 'resistor') return node.resistance;
    if (node.op === 'series') {
      return node.children.reduce(function (total, child) { return total + resistanceOf(child); }, 0);
    }
    var inverse = node.children.reduce(function (total, child) {
      return total + 1 / resistanceOf(child);
    }, 0);
    if (!isFinite(inverse) || inverse <= 0) throw new Error('التوازي مش متعرّف هنا');
    return 1 / inverse;
  }

  function equivalentResistance(text) {
    return resistanceOf(parse(text));
  }

  // Name the resistors left to right so the answer can be read against the drawing.
  function label(node, counter) {
    if (node.op === 'resistor') {
      counter.n += 1;
      node.label = 'R' + counter.n;
      return;
    }
    node.children.forEach(function (child) { label(child, counter); });
  }

  // Push the current down the tree: a series branch shares one current, a parallel branch shares one voltage.
  function distribute(node, current, rows) {
    if (node.op === 'resistor') {
      rows.push({
        label: node.label,
        resistance: node.resistance,
        current: current,
        voltage: current * node.resistance,
        power: current * current * node.resistance
      });
      return;
    }
    if (node.op === 'series') {
      node.children.forEach(function (child) { distribute(child, current, rows); });
      return;
    }
    var across = current * resistanceOf(node);
    node.children.forEach(function (child) {
      distribute(child, across / resistanceOf(child), rows);
    });
  }

  // The whole circuit: the equivalent resistance, the total current, and one row per resistor.
  function solve(text, voltage) {
    var volts = Number(voltage);
    if (!isFinite(volts) || volts <= 0) throw new Error('الجهد لازم يكون أكبر من صفر');
    var tree = parse(text);
    label(tree, { n: 0 });
    var total = resistanceOf(tree);
    var current = volts / total;
    var rows = [];
    distribute(tree, current, rows);
    return {
      network: String(text).trim(),
      voltage: volts,
      resistance: total,
      current: current,
      power: volts * current,
      rows: rows
    };
  }

  var api = {
    parse: parse,
    equivalentResistance: equivalentResistance,
    solve: solve
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CircuitSolver = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);