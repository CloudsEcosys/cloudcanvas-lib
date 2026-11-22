// The circuit kind and the symbols it draws: IEEE 315 / IEC 60617 symbols with true pins (IEEE 91 gates), wires at
// right angles from pin to pin, never through a part, never along another net, a dot wherever three or more meet;
// grounds, rails and net labels as flags; and, given no grid places, a schematic laid out the way an engineer draws one.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';
import { circTurn } from '../../diagrams/kinds/circuit.js';
import { SYMBOLS } from '../../diagrams/symbols.js';
import { CIRCUIT_SYMBOLS } from '../../diagrams/symbols/circuit.js';

const kind = KINDS.find((one) => one.name === 'circuit');
const sample = kind.sample;
const near = (p, q) => Math.abs(p[0] - q[0]) < 0.11 && Math.abs(p[1] - q[1]) < 0.11;
const item = (id, title, part, more = {}) => ({ id, title, fields: { part, ...more } });
const wire = (from, to, fromPin, toPin) => ({ from, to, fields: { ...(fromPin === undefined ? {} : { fromPin }), ...(toPin === undefined ? {} : { toPin }) } });

/** The LED switched by a transistor, every part on the grid: the sample of the last pass. */
const LED = {
  items: [
    item('b1', 'B1', 'battery', { value: '9 V', col: 0, row: 2 }), item('s1', 'S1', 'push-button', { value: 'on', col: 1, row: 0, rotate: 90 }),
    item('r1', 'R1', 'resistor', { value: '10 kΩ', col: 2, row: 2 }), item('r3', 'R3', 'resistor', { value: '100 kΩ', col: 3, row: 3, rotate: 90 }),
    item('q1', 'Q1', 'npn', { value: '2N3904', col: 4, row: 2 }), item('r2', 'R2', 'resistor', { value: '470 Ω', col: 4, row: 0, rotate: 90 }),
    item('d1', 'D1', 'led', { value: 'red', col: 4, row: 1, rotate: 90 }), item('gnd', 'GND', 'ground', { col: 4, row: 4 })
  ],
  links: [wire('b1', 'r2', 0, 0), wire('b1', 's1', 0, 0), wire('s1', 'r1', 1, 0), wire('r1', 'q1', 1, 0), wire('r3', 'q1', 0, 0), wire('r2', 'd1', 1, 0), wire('d1', 'q1', 1, 1), wire('q1', 'gnd', 2, 0), wire('r3', 'gnd', 1, 0), wire('b1', 'gnd', 1, 0)]
};
const LOOSE = { ...LED, items: LED.items.map((one) => ({ ...one, fields: { part: one.fields.part, value: one.fields.value } })) };

/** Where each pin of a drawn symbol lands in the scene. */
const pinsOf = (s) => SYMBOLS[s.name].pins.map((pin) => circTurn(pin, s.rotate ?? 0, s.w).map((n, k) => n + (k ? s.y : s.x)));
const symbolsOf = (drawn, id) => drawn.shapes.filter((s) => s.t === 'symbol' && s.ref === id);
const symbolOf = (drawn, id) => symbolsOf(drawn, id)[0];
const wiresOf = (drawn) => drawn.shapes.filter((s) => s.t === 'line');
const runsOf = (line) => line.points.slice(1).map((p, k) => [line.points[k], p]);
const middle = (s) => [s.x + s.w / 2, s.y + s.h / 2];

/** The arms that leave a point: along each wire through or from it, deduplicated, and a part's lead if a pin is there. */
function armsAt(point, lines, pins) {
  const arms = new Set();
  for (const line of lines) {
    for (const [a, b] of runsOf(line)) {
      const onRun = Math.min(a[0], b[0]) - 0.1 <= point[0] && point[0] <= Math.max(a[0], b[0]) + 0.1 && Math.min(a[1], b[1]) - 0.1 <= point[1] && point[1] <= Math.max(a[1], b[1]) + 0.1;
      if (!onRun || (a[0] !== b[0] && a[1] !== b[1])) continue;
      if (!near(a, point)) arms.add(a[0] === b[0] ? (a[1] < point[1] ? 'up' : 'down') : (a[0] < point[0] ? 'left' : 'right'));
      if (!near(b, point)) arms.add(a[0] === b[0] ? (b[1] < point[1] ? 'up' : 'down') : (b[0] < point[0] ? 'left' : 'right'));
    }
  }
  return arms.size + (pins.some((pin) => near(pin, point)) ? 1 : 0);
}

/** Runs of two wires that cross as a plus: each passes through the other's inside. */
function crossings(lines) {
  const runs = lines.flatMap((line, k) => runsOf(line).map((run) => [k, run]));
  const inside = (v, a, b) => v > Math.min(a, b) + 0.1 && v < Math.max(a, b) - 0.1;
  const plus = ([a, b], [c, d]) => a[1] === b[1] && c[0] === d[0] && inside(c[0], a[0], b[0]) && inside(a[1], c[1], d[1]);
  return runs.flatMap(([i, r]) => runs.filter(([j, q]) => i < j && (plus(r, q) || plus(q, r))).map(([j]) => [i, j]));
}

/** No wire runs through a drawn symbol's box (a flag's own lead and stub excepted). */
function assertClear(drawn) {
  const boxes = drawn.shapes.filter((s) => s.t === 'symbol');
  for (const line of wiresOf(drawn)) {
    for (const [a, b] of runsOf(line)) {
      const hit = boxes.find((s) => Math.max(a[0], b[0]) > s.x + 0.5 && Math.min(a[0], b[0]) < s.x + s.w - 0.5 && Math.max(a[1], b[1]) > s.y + 0.5 && Math.min(a[1], b[1]) < s.y + s.h - 0.5);
      assert.ok(!hit, `a run ${a} → ${b} passes through ${hit?.name} ${hit?.ref}`);
    }
  }
}

test('every symbol is path data in its 100 × 100 box, its pins inside it, and names its standard', () => {
  const asked = ['pmos', 'njfet', 'pjfet', 'schottky', 'photodiode', 'phototransistor', 'potentiometer', 'variable-resistor', 'variable-capacitor', 'transformer', 'crystal', 'relay-no', 'relay-nc',
    'spdt', 'dpdt', 'and-gate', 'or-gate', 'not-gate', 'nand-gate', 'nor-gate', 'xor-gate', 'buffer', 'connector-2', 'connector-3', 'connector-4', 'voltmeter', 'ammeter', 'diode-bridge', 'antenna',
    'speaker', 'microphone', 'current-source', 'vcc', 'vdd', 'chassis-ground', 'signal-ground', 'net-label', 'resistor', 'capacitor', 'npn', 'nmos', 'ground', 'battery', 'op-amp', 'ic'];
  for (const name of asked) assert.ok(SYMBOLS[name], `the circuit symbol ${name} exists`);
  for (const [name, symbol] of Object.entries(CIRCUIT_SYMBOLS)) {
    assert.match(symbol.d, /^[MLHVCSQTAZ][MLHVCSQTAZ0-9.\s-]*$/, `${name}: absolute path commands and numbers only`);
    assert.ok(symbol.pins.length > 0, `${name} has pins`);
    for (const [x, y] of symbol.pins) assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100 && ([x, y].includes(0) || [x, y].includes(100)), `${name}: pin ${x},${y} on the box's edge`);
    for (const n of symbol.d.match(/-?\d*\.?\d+/g)) assert.ok(Number(n) >= 0 && Number(n) <= 100, `${name}: ${n} inside the box`);
    assert.match(symbol.about, /IEEE 315|IEEE 91|IEC 60617/, `${name} names its standard`);
  }
  assert.equal(SYMBOLS.potentiometer.pins.length, 3, 'a potentiometer has its wiper');
  assert.equal(SYMBOLS.dpdt.pins.length, 6);
  assert.equal(SYMBOLS['diode-bridge'].pins.length, 4);
});

test('the kind declares its standard and its whole vocabulary', () => {
  assert.match(kind.standard, /IEEE 315/);
  assert.match(kind.standard, /IEEE 91/);
  assert.deepEqual(kind.choices.part, Object.keys(CIRCUIT_SYMBOLS));
  assert.deepEqual(kind.choices.rotate, [0, 90, 180, 270]);
  assert.deepEqual(Object.keys(kind.linkFields), ['fromPin', 'toPin']);
  for (const name of kind.choices.part) {
    const drawn = scene('circuit', { items: [item('x', 'X1', name, { value: '1' })] });
    assert.equal(symbolOf(drawn, 'x')?.name, name, `${name} draws`);
  }
});

test('grid places: every wire runs at right angles from the pin asked for to the pin asked for', () => {
  const drawn = scene('circuit', LED);
  const wires = wiresOf(drawn);
  assert.equal(wires.length, LED.links.length);
  LED.links.forEach((link, k) => {
    const [from, to] = [pinsOf(symbolOf(drawn, link.from)), pinsOf(symbolOf(drawn, link.to))];
    assert.ok(near(wires[k].points[0], from[link.fields.fromPin]), `wire ${k} starts on ${link.from} pin ${link.fields.fromPin}`);
    assert.ok(near(wires[k].points.at(-1), to[link.fields.toPin]), `wire ${k} ends on ${link.to} pin ${link.fields.toPin}`);
    for (const [a, b] of runsOf(wires[k])) assert.ok(a[0] === b[0] || a[1] === b[1], `wire ${k} runs at right angles`);
  });
  assertClear(drawn);
  const across = (id) => middle(symbolOf(drawn, id))[0];
  assert.ok(across('b1') < across('s1') && across('s1') < across('r1') && across('r1') < across('r3') && across('r3') < across('q1'), 'each part in its column');
});

test('grid places: a dot wherever three or more wires meet, and nowhere else; nets never share a run', () => {
  const drawn = scene('circuit', LED);
  const wires = wiresOf(drawn);
  const pins = drawn.shapes.filter((s) => s.t === 'symbol').flatMap(pinsOf);
  const dots = drawn.shapes.filter((s) => s.t === 'dot').map((s) => [s.x, s.y]);
  assert.equal(dots.length, 4, 'the rail to S1, the base node, and two on the ground rail');
  for (const dot of dots) assert.ok(armsAt(dot, wires, pins) >= 3, `the dot at ${dot} joins three or more`);
  for (const point of wires.flatMap((line) => line.points)) if (armsAt(point, wires, pins) >= 3) assert.ok(dots.some((dot) => near(dot, point)), `a junction at ${point} has its dot`);
  const net = new Map();
  const find = (key) => (net.get(key) === key || !net.has(key) ? key : find(net.get(key)));
  LED.links.forEach((link) => net.set(find(`${link.from}:${link.fields.fromPin}`), find(`${link.to}:${link.fields.toPin}`)));
  const netOf = (k) => find(`${LED.links[k].from}:${LED.links[k].fields.fromPin}`);
  const along = ([a, b], [c, d]) => (a[0] === b[0] && c[0] === d[0] && a[0] === c[0] && Math.min(Math.max(a[1], b[1]), Math.max(c[1], d[1])) - Math.max(Math.min(a[1], b[1]), Math.min(c[1], d[1])) > 0.1)
    || (a[1] === b[1] && c[1] === d[1] && a[1] === c[1] && Math.min(Math.max(a[0], b[0]), Math.max(c[0], d[0])) - Math.max(Math.min(a[0], b[0]), Math.min(c[0], d[0])) > 0.1);
  for (let i = 0; i < wires.length; i += 1) {
    for (let j = i + 1; j < wires.length; j += 1) if (netOf(i) !== netOf(j)) assert.ok(!runsOf(wires[i]).some((r) => runsOf(wires[j]).some((q) => along(r, q))), `wires ${i} and ${j} share a run`);
  }
});

test('grid places: each part says its designator and value beside it, and turns as asked', () => {
  const drawn = scene('circuit', LED);
  const words = drawn.shapes.filter((s) => s.t === 'text').map((s) => s.text);
  for (const one of LED.items) assert.ok(words.includes(one.title), `${one.title} is written`);
  for (const value of ['9 V', '10 kΩ', '470 Ω', '2N3904']) assert.ok(words.includes(value), `${value} is written`);
  assert.equal(symbolOf(drawn, 'r2').rotate, 90);
  assert.equal(symbolOf(drawn, 'q1').rotate, undefined);
});

test('the sample, laid out with no places: signal left to right, rails over their pins, grounds under theirs, no wire on their nets', () => {
  const drawn = scene('circuit', sample);
  const x = (id) => middle(symbolOf(drawn, id))[0];
  for (const [a, b] of [['cc-j1', 'cc-rv1'], ['cc-rv1', 'cc-u1'], ['cc-u1', 'cc-r1'], ['cc-r1', 'cc-q2'], ['cc-q2', 'cc-d1'], ['cc-d1', 'cc-la1']]) assert.ok(x(a) < x(b), `${a} stands left of ${b}`);
  const grounds = symbolsOf(drawn, 'cc-gnd');
  const rails = symbolsOf(drawn, 'cc-vcc');
  assert.equal(grounds.length, 4, 'a ground at each pin of the ground net: J1, RV1, Q2, LA1');
  assert.equal(rails.length, 5, 'a rail over J1, Q1, K1, D1 and the contact');
  for (const flag of [...grounds, ...rails]) assert.equal(flag.rotate, undefined, 'grounds point down and rails up');
  const tops = rails.map((s) => pinsOf(s)[0]);
  const feet = grounds.map((s) => pinsOf(s)[0]);
  for (const id of ['cc-q1', 'cc-k1', 'cc-d1', 'cc-k1a']) assert.ok(tops.some((pin) => pinsOf(symbolOf(drawn, id)).some((own) => near(own, pin))), `${id} carries a rail at its top pin`);
  for (const id of ['cc-rv1', 'cc-q2', 'cc-la1']) assert.ok(feet.some((pin) => pinsOf(symbolOf(drawn, id)).some((own) => near(own, pin) && own[1] <= pin[1])), `${id} stands on a ground`);
  assert.equal(drawn.shapes.filter((s) => s.t === 'text' && s.text === '+12 V').length, 5, 'each rail is named');
  const lines = wiresOf(drawn);
  for (const pin of feet) assert.ok(!lines.some((line) => line.points.some((p) => near(p, pin)) && line.points.length > 2), 'no wire runs on to a ground');
  assertClear(drawn);
});

test('the sample: like-named net labels join U1 to R1 with no wire between them', () => {
  const drawn = scene('circuit', sample);
  const names = drawn.shapes.filter((s) => s.t === 'text' && s.text === 'DARK');
  assert.equal(names.length, 2);
  assert.equal(drawn.shapes.filter((s) => s.t === 'poly' && s.closed).length, 2, 'each name in its tag');
  const [out, input] = [pinsOf(symbolOf(drawn, 'cc-u1'))[1], pinsOf(symbolOf(drawn, 'cc-r1'))[0]];
  const touches = (line, p) => line.points.some((q) => near(q, p));
  assert.ok(!wiresOf(drawn).some((line) => touches(line, out) && touches(line, input)), 'no wire from U1 to R1');
  assert.ok(names[0].x > out[0] && names[1].x < input[0], 'each label stands off its own pin');
});

test('a female contact is two lines at 90 degrees, not an arrowhead (IEEE 315 5.3)', () => {
  for (const name of ['connector-2', 'connector-3', 'connector-4']) {
    const arms = [...SYMBOLS[name].d.matchAll(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/g)].map((m) => m.slice(1).map(Number));
    assert.equal(arms.length, SYMBOLS[name].pins.length * 2, `${name}: two arms a contact`);
    for (const [x0, y0, x1, y1] of arms) assert.equal(Math.abs(x1 - x0), Math.abs(y1 - y0), `${name}: each arm at 45 degrees to the wire`);
    assert.ok(!SYMBOLS[name].fill, `${name}: drawn open`);
  }
});

test('the sample is sound: a Schmitt inverter rated for 12 V, the relay contact named apart from its coil', () => {
  const byId = new Map(sample.items.map((one) => [one.id, one]));
  assert.equal(byId.get('cc-u1').fields.part, 'schmitt-inverter');
  assert.equal(byId.get('cc-u1').fields.value, 'CD40106B', '3 to 18 V (TI SCHS097F), on the +12 V rail');
  assert.equal(byId.get('cc-k1a').title, 'K1A');
  assert.match(byId.get('cc-k1a').fields.value, /\d+ A \d+ V/, 'the contact has a rating');
  const parts = sample.items.filter((one) => one.fields.part !== 'net-label');
  assert.equal(new Set(parts.map((one) => one.title)).size, parts.length, 'every part has its own designator');
  assert.match(SYMBOLS.lamp.about, /IEEE 315A 11\.1\.1A\.1/);
  assert.match(SYMBOLS['schmitt-inverter'].about, /IEEE 91/);
});

test('the sample: wires and symbols in one ink, every rail on one row, flag and pin words as large as a designator', () => {
  const drawn = scene('circuit', sample);
  const tones = new Set(drawn.shapes.filter((s) => ['line', 'symbol', 'dot'].includes(s.t)).map((s) => s.tone));
  assert.deepEqual([...tones], ['ink']);
  const tops = symbolsOf(drawn, 'cc-vcc').map((s) => pinsOf(s)[0][1]);
  assert.equal(new Set(tops).size, 1, `the rails stand at ${tops}`);
  const words = drawn.shapes.filter((s) => s.t === 'text' && ['+12 V', 'DARK', '1', '2'].includes(s.text));
  assert.equal(words.length, 9, 'five rails, two net labels, two pin numbers');
  for (const word of words) assert.ok(word.size >= 15, `${word.text} at ${word.size}`);
});

test('the sample: wires run straight where they can, cross no other wire, and meet at dots', () => {
  const drawn = scene('circuit', sample);
  const lines = wiresOf(drawn);
  const bends = lines.reduce((sum, line) => sum + line.points.length - 2, 0);
  assert.ok(bends <= 2, `${bends} bends`);
  assert.deepEqual(crossings(wiresOf(drawn)), []);
  assert.equal(drawn.shapes.filter((s) => s.t === 'dot').length, 1, 'the collector, the coil and the diode meet at one dot');
  const coil = pinsOf(symbolOf(drawn, 'cc-k1'));
  const collector = pinsOf(symbolOf(drawn, 'cc-q2'))[1];
  assert.equal(coil[1][0], collector[0], 'the relay coil stands straight over the collector');
  assert.ok(coil[1][1] < collector[1]);
});

test('the old sample with no places: no tangle, supply along the top, grounds as symbols', () => {
  const drawn = scene('circuit', LOOSE);
  const lines = wiresOf(drawn);
  assert.deepEqual(crossings(lines), [], 'no wire crosses another');
  assert.ok(lines.reduce((sum, line) => sum + line.points.length - 2, 0) <= 6, 'few bends');
  assert.equal(symbolsOf(drawn, 'gnd').length, 3, 'a ground under B1, R3 and Q1');
  const parts = ['b1', 's1', 'r1', 'r2', 'd1', 'q1', 'r3'].map((id) => symbolOf(drawn, id));
  const top = Math.min(...parts.map((s) => s.y));
  const supply = lines.filter((line) => line.points.some((p) => near(p, pinsOf(symbolOf(drawn, 'b1'))[0])));
  assert.ok(supply.every((line) => Math.min(...line.points.map((p) => p[1])) <= top + 1), 'the supply runs along the top');
  assert.ok(middle(symbolOf(drawn, 'b1'))[0] < middle(symbolOf(drawn, 'r1'))[0] && middle(symbolOf(drawn, 'r1'))[0] < middle(symbolOf(drawn, 'q1'))[0], 'battery, resistor, transistor left to right');
  assert.equal(symbolOf(drawn, 'r3').rotate, 90, 'the shunt to ground stands upright');
  assertClear(drawn);
});

test('feedback stands over its amplifier, and a pull-up over its collector', () => {
  const drawn = scene('circuit', {
    items: [item('in', 'IN', 'terminal'), item('r1', 'R1', 'resistor'), item('r2', 'R2', 'resistor'), item('u1', 'U1', 'op-amp'), item('g', 'GND', 'ground'), item('out', 'OUT', 'terminal'),
      item('q1', 'Q1', 'npn'), item('rc', 'R3', 'resistor'), item('v', 'VCC', 'vcc')],
    links: [wire('in', 'r1', 0, 0), wire('r1', 'u1', 1, 0), wire('u1', 'r2', 0, 0), wire('r2', 'u1', 1, 2), wire('u1', 'g', 1), wire('u1', 'q1', 2, 0), wire('q1', 'g', 2), wire('v', 'rc'), wire('rc', 'q1', 1, 1), wire('q1', 'out', 1, 0)]
  });
  const [r2, u1] = [symbolOf(drawn, 'r2'), symbolOf(drawn, 'u1')];
  assert.ok(r2.y + r2.h <= u1.y && Math.abs(middle(r2)[0] - middle(u1)[0]) < 1, 'R2 over U1');
  const [rc, collector] = [pinsOf(symbolOf(drawn, 'rc')), pinsOf(symbolOf(drawn, 'q1'))[1]];
  assert.ok(rc.some((pin) => pin[0] === collector[0] && pin[1] < collector[1]), 'R3 straight over the collector');
  assert.deepEqual(crossings(wiresOf(drawn)), []);
  assertClear(drawn);
});

test('meters write their letter upright, connectors and ICs number their pins', () => {
  const drawn = scene('circuit', {
    items: [item('m', 'M1', 'voltmeter'), item('a', 'M2', 'ammeter', { rotate: 90 }), item('j', 'J1', 'connector-3'), item('u', 'U1', 'ic')],
    links: []
  });
  const texts = drawn.shapes.filter((s) => s.t === 'text');
  for (const [id, letter] of [['m', 'V'], ['a', 'A']]) {
    const s = symbolOf(drawn, id);
    assert.ok(texts.some((t) => t.text === letter && Math.abs(t.x - middle(s)[0]) < 1 && t.rotate === undefined), `${id} says ${letter}`);
  }
  for (const n of ['1', '2', '3']) assert.ok(texts.some((t) => t.text === n), `pin ${n} is numbered`);
  assert.equal(texts.filter((t) => t.text === '8').length, 1, 'the IC numbers its eight pins');
});

test('a part keeps a turn it is given; a ground without a place stands at its pins on the grid too', () => {
  const auto = scene('circuit', { items: [item('r', 'R1', 'resistor', { rotate: 90 }), item('c', 'C1', 'capacitor')], links: [wire('r', 'c', 1, 0)] });
  assert.equal(symbolOf(auto, 'r').rotate, 90);
  const grid = scene('circuit', {
    items: [item('r', 'R1', 'resistor', { col: 0, row: 0, rotate: 90 }), item('c', 'C1', 'capacitor', { col: 1, row: 0, rotate: 90 }), item('g', 'GND', 'ground')],
    links: [wire('r', 'g', 1), wire('c', 'g', 1), wire('r', 'c', 0, 0)]
  });
  assert.equal(symbolsOf(grid, 'g').length, 2, 'one ground under each');
  assert.equal(wiresOf(grid).length, 1, 'only the wire between R1 and C1');
});

test('the same input draws the same scene', () => {
  for (const input of [sample, LOOSE, LED]) assert.deepEqual(scene('circuit', input), scene('circuit', structuredClone(input)));
});
