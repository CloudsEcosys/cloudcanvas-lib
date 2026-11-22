// The P&ID kind, ANSI/ISA-5.1: its symbols, instrument bubbles and their locations, tags read into their letters,
// every kind of instrument line with its mark, actuators and fail positions on valve bodies, lines on pins of their
// own, the process left to right with instruments in rows above, branches off their nozzles, nozzles drawn only where
// a line meets them, instruments on a line, words that read at 0.46, and no line through a symbol it does not join.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';
import { TYPE, textWidth } from '../../diagrams/scene.js';
import { PID_BODIES, PID_INSTRUMENTS, PID_SIZES } from '../../diagrams/kinds/pid-parts.js';
import { pidReadTag } from '../../diagrams/kinds/pid-tag.js';
import { SYMBOLS } from '../../diagrams/symbols.js';

const kind = KINDS.find((one) => one.name === 'pid');
const sample = kind.sample;
const near = (p, q) => Math.abs(p[0] - q[0]) < 0.11 && Math.abs(p[1] - q[1]) < 0.11;
const symbolsOf = (drawn, id) => drawn.shapes.filter((s) => s.t === 'symbol' && s.ref === id);
const symbolOf = (drawn, id) => symbolsOf(drawn, id)[0];
const pinsOf = (s) => SYMBOLS[s.name].pins.map(([px, py]) => {
  const [[dx, dy], [c, n]] = [[((px - 50) * s.w) / 100, ((py - 50) * s.h) / 100], [[1, 0], [0, 1], [-1, 0], [0, -1]][((s.rotate ?? 0) / 90) % 4]];
  return [s.x + s.w / 2 + dx * c - dy * n, s.y + s.h / 2 + dx * n + dy * c];
});
const middle = (s) => [s.x + s.w / 2, s.y + s.h / 2];
const strokesOf = (drawn) => drawn.shapes.filter((s) => s.t === 'line');
const item = (id, fields, title = id) => ({ id, title, fields });
const chain = (ids, line = 'process') => ids.slice(1).map((id, k) => ({ from: ids[k], to: id, fields: { line } }));
const LINES = kind.choices.line.filter((line) => line !== 'process');
const linesInput = {
  items: LINES.flatMap((line, k) => [item(`f${k}`, { part: 'instrument', tag: `PT-${k}` }), item(`c${k}`, { part: 'instrument-shared', location: 'panel', tag: `PIC-${k}` })]),
  links: LINES.map((line, k) => ({ from: `f${k}`, to: `c${k}`, fields: { line } }))
};
const valvesInput = {
  items: [item('p', { part: 'pump' }), item('v', { part: 'globe-valve', tag: 'FV-1', actuator: 'piston', fail: 'FO' }), item('b', { part: 'ball-valve', actuator: 'motor', fail: 'FL' }),
    item('d', { part: 'vessel-vertical' }), item('c', { part: 'instrument-plc', location: 'panel', tag: 'FIC-1' })],
  links: [...chain(['p', 'v', 'b', 'd']), { from: 'c', to: 'v', fields: { line: 'pneumatic' } }]
};

test('every part, actuator and instrument bubble is a symbol, and says the standard it is drawn by', () => {
  const variants = PID_INSTRUMENTS.kinds.flatMap((base) => Object.values(PID_INSTRUMENTS.locations).map((line) => base + line));
  const actuators = kind.choices.actuator.map((name) => `actuator-${name}`);
  for (const name of [...kind.choices.part, ...variants, ...actuators]) {
    assert.ok(SYMBOLS[name], `the P&ID symbol ${name} exists`);
    assert.match(SYMBOLS[name].about, /\((ISA 5\.1|P&ID practice)\)/, name);
    for (const [x, y] of SYMBOLS[name].pins) assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100, `${name}: its pins are in its box`);
  }
  for (const name of [...variants, ...actuators, 'check-valve', 'control-valve', 'orifice-plate', 'venturi', 'magnetic-flowmeter']) assert.match(SYMBOLS[name].about, /ISA 5\.1/, name);
  for (const name of ['pump', 'tank', 'column', 'mixer', 'air-cooler', 'y-strainer', 'off-page']) assert.match(SYMBOLS[name].about, /P&ID practice/, name);
  assert.ok(Object.keys(PID_BODIES).every((name) => kind.choices.part.includes(name)), 'every body an actuator stands on is a part');
});

test('the check valve is ISA 5.1’s generic one: flow in at its left pin, out at its right, as its arrow shows', () => {
  assert.ok(SYMBOLS['check-valve'].fill && SYMBOLS['check-valve'].d.includes('M20 30L80 70'), 'end bars, the disc across, a filled flow arrow');
  const drawn = scene('pid', { items: [item('a', { part: 'pump' }), item('k', { part: 'check-valve' }), item('b', { part: 'tank' })], links: [{ from: 'k', to: 'b', fields: { line: 'process' } }, { from: 'a', to: 'k', fields: { line: 'process' } }] });
  const [out, into] = strokesOf(drawn);
  const check = symbolOf(drawn, 'k');
  assert.ok(near(out.points[0], pinsOf(check)[1]) && near(into.points.at(-1), pinsOf(check)[0]), 'the process enters at the left pin and leaves at the right');
});

test('a tag is read into its variable, its modifier, its functions and its loop; letters ISA 5.1 has no place for are kept and flagged', () => {
  const roles = (tag) => pidReadTag(tag).functions.map((f) => `${f.letter}:${f.role}`).join(' ');
  assert.deepEqual(pidReadTag('FIC-101'), {
    letters: 'FIC', loop: '101', variable: { letter: 'F', means: 'flow rate' }, modifier: null, unknown: [],
    functions: [{ letter: 'I', role: 'readout', means: 'indicate' }, { letter: 'C', role: 'output', means: 'control' }]
  });
  assert.equal(pidReadTag('PDIT 2001').modifier.means, 'differential');
  assert.equal(pidReadTag('pdit 2001').loop, '2001');
  assert.equal(pidReadTag('PSV-1').modifier.means, 'safety', 'S before V is the safety modifier');
  assert.equal(roles('PSHH-7'), 'S:output H:modifier H:modifier', 'S elsewhere is a switch, H high');
  assert.equal(roles('LAL-3'), 'A:readout L:modifier', 'L after a function is low');
  assert.equal(roles('LL-4'), 'L:readout', 'L first is a light');
  assert.equal(pidReadTag('FQI-7').modifier.means, 'integrate, totalize');
  assert.deepEqual(pidReadTag('TQD-5').unknown, ['D']);
  assert.equal(pidReadTag('Flow transmitter').letters, '', 'words that are not a tag');
  const drawn = scene('pid', { items: [item('a', { part: 'instrument', tag: 'TQD-5' }), item('b', { part: 'instrument', tag: 'TIC-5' })], links: [] });
  const texts = drawn.shapes.filter((s) => s.t === 'text');
  assert.equal(texts.find((s) => s.text === 'TQD').tone, 'red');
  assert.equal(texts.find((s) => s.text === 'TIC').tone, undefined);
});

test('an instrument’s location draws its line; control-room instruments stand over field ones, letters over the line and number under', () => {
  const items = Object.keys(PID_INSTRUMENTS.locations).map((location, k) => item(`i${k}`, { part: 'instrument-shared', location, tag: `FIC-${k}` }));
  const drawn = scene('pid', { items: [...items, item('raw', { part: 'instrument-computer-aux', tag: 'FY-9' })], links: [] });
  assert.deepEqual(items.map((one) => symbolOf(drawn, one.id).name), ['instrument-shared', 'instrument-shared-panel', 'instrument-shared-behind', 'instrument-shared-aux', 'instrument-shared-aux-behind']);
  assert.equal(symbolOf(drawn, 'raw').name, 'instrument-computer-aux', 'a part may name its location itself');
  const field = symbolOf(drawn, 'i0');
  for (const id of ['i1', 'i2', 'i3', 'i4']) assert.ok(symbolOf(drawn, id).y + symbolOf(drawn, id).h < field.y, `${id} stands over the field row`);
  const panel = symbolOf(drawn, 'i1');
  const texts = drawn.shapes.filter((s) => s.t === 'text' && Math.abs(s.x - middle(panel)[0]) < 1 && s.y > panel.y && s.y < panel.y + panel.h);
  assert.ok(texts.find((s) => s.text === 'FIC').y < middle(panel)[1] && texts.find((s) => s.text === '1').y - 10 > middle(panel)[1]);
});

test('every instrument line draws in its ISA 5.1 style, its marks along it', () => {
  const drawn = scene('pid', linesInput);
  const strokes = strokesOf(drawn);
  assert.equal(strokes.length, LINES.length);
  const marks = (k) => drawn.shapes.filter((s) => (s.t === 'poly' || s.t === 'dot') && strokes[k].points.some((p, n) => n && Math.min(p[0], strokes[k].points[n - 1][0]) - 8 <= (s.x ?? s.points[0][0]) && (s.x ?? s.points[0][0]) <= Math.max(p[0], strokes[k].points[n - 1][0]) + 8 && Math.min(p[1], strokes[k].points[n - 1][1]) - 8 <= (s.y ?? s.points[0][1]) && (s.y ?? s.points[0][1]) <= Math.max(p[1], strokes[k].points[n - 1][1]) + 8));
  const at = (line) => LINES.indexOf(line);
  for (const line of LINES) assert.ok(strokes[at(line)].width < 3 && !strokes[at(line)].ends, `${line} is thin, with no arrow`);
  assert.equal(strokes[at('electric')].dash, 'dashed');
  for (const line of LINES.filter((one) => one !== 'electric')) assert.equal(strokes[at(line)].dash, undefined, `${line} is solid`);
  assert.equal(marks(at('connection')).length, 0, 'a process connection carries no marks');
  assert.equal(marks(at('pneumatic')).filter((s) => s.t === 'poly').length % 2, 0, 'pneumatic: slashes in pairs');
  for (const line of ['hydraulic', 'capillary', 'electromagnetic']) assert.ok(marks(at(line)).some((s) => s.t === 'poly'), `${line} carries its marks`);
  assert.ok(marks(at('data')).some((s) => s.t === 'dot' && s.tone === 'panel'), 'data: open circles');
  assert.ok(marks(at('mechanical')).filter((s) => s.t === 'dot').length % 3 === 0, 'mechanical: a dot in a circle');
  assert.equal(scene('pid', { ...linesInput, links: [{ from: 'f0', to: 'c0', fields: { line: 'signal' } }] }).shapes.find((s) => s.t === 'line').dash, 'dashed', 'signal reads as electric');
});

test('an actuator stands on its valve body, takes the signal at its top, and the fail position is written under the body', () => {
  const drawn = scene('pid', valvesInput);
  const [body, actuator] = symbolsOf(drawn, 'v');
  assert.deepEqual([body.name, actuator.name], ['globe-valve', 'actuator-piston']);
  assert.ok(Math.abs(actuator.y + actuator.h - (body.y + (PID_BODIES['globe-valve'] * body.h) / 100)) < 0.11 && Math.abs(middle(actuator)[0] - middle(body)[0]) < 0.11, 'its stem’s foot on the body');
  assert.equal(symbolsOf(drawn, 'b')[1].name, 'actuator-motor');
  const signal = strokesOf(drawn).find((s) => s.width < 3);
  assert.ok(near(signal.points.at(-1), pinsOf(actuator)[0]), 'the pneumatic signal ends on the actuator');
  const texts = drawn.shapes.filter((s) => s.t === 'text');
  for (const [id, fail] of [['v', 'FO'], ['b', 'FL']]) {
    const under = texts.find((s) => s.text === fail);
    const valve = symbolOf(drawn, id);
    assert.ok(under && Math.abs(under.x - middle(valve)[0]) < 0.11 && under.y > middle(valve)[1] + valve.h * 0.25, `${fail} under its body`);
  }
  const plain = scene('pid', { items: [item('p', { part: 'pump', actuator: 'motor', fail: 'FC' })], links: [] });
  assert.equal(symbolsOf(plain, 'p').length, 1, 'only a valve body takes an actuator');
  assert.ok(!plain.shapes.some((s) => s.text === 'FC'), 'only an actuated valve has a fail position');
});

test('lines keep to pins of their own: two signals never leave an instrument as one, a pump’s suction and discharge are kept', () => {
  const drawn = scene('pid', sample);
  const pinsUsed = (id) => strokesOf(drawn).flatMap((s) => [s.points[0], s.points.at(-1)]).filter((p) => pinsOf(symbolOf(drawn, id)).some((q) => near(p, q)));
  for (const id of ['pid-fic', 'pid-tic', 'pid-fy', 'pid-ft']) {
    const used = pinsUsed(id).map((p) => p.join());
    assert.equal(new Set(used).size, used.length, `${id}: each line on a pin of its own`);
  }
  const reflux = { items: [item('d', { part: 'vessel-vertical' }), item('p', { part: 'pump-pd' }), item('c', { part: 'column' })], links: [{ from: 'p', to: 'c', fields: { line: 'process' } }, { from: 'd', to: 'p', fields: { line: 'process' } }] };
  const lines = strokesOf(scene('pid', reflux));
  const pump = symbolOf(scene('pid', reflux), 'p');
  assert.ok(near(lines[0].points[0], pinsOf(pump)[1]) && near(lines[1].points.at(-1), pinsOf(pump)[0]), 'out of the discharge, into the suction, whatever the links’ order');
  const motor = { items: [item('t', { part: 'tank' }), item('p', { part: 'pump' }), item('d', { part: 'tank' }), item('hs', { part: 'instrument', tag: 'HS-1' })],
    links: [...chain(['t', 'p', 'd']), { from: 'hs', to: 'p', fields: { line: 'electric' } }] };
  const drawn2 = scene('pid', motor);
  const [signal, centrifugal] = [strokesOf(drawn2)[2], symbolOf(drawn2, 'p')];
  assert.ok(!pinsOf(centrifugal).some((pin) => near(pin, signal.points.at(-1))), 'a signal to a pump lands on its casing, not on a nozzle');
  assert.ok(Math.abs(signal.points.at(-1)[1] - (centrifugal.y + centrifugal.h * 0.267)) < 0.2, 'at the top of its casing');
});

test('the sample: the process left to right, relief over what it vents, field instruments over what they measure, controllers above', () => {
  const drawn = scene('pid', sample);
  const xs = ['pid-tk', 'pid-hv', 'pid-p', 'pid-ck', 'pid-fe', 'pid-fv', 'pid-e', 'pid-d', 'pid-out'].map((id) => middle(symbolOf(drawn, id))[0]);
  assert.deepEqual(xs, [...xs].sort((a, b) => a - b));
  const [psv, drum] = [symbolOf(drawn, 'pid-psv'), symbolOf(drawn, 'pid-d')];
  const vent = strokesOf(drawn)[sample.links.findIndex((link) => link.to === 'pid-psv')];
  assert.ok(psv.y + psv.h < drum.y && vent.points.length === 2 && vent.points[0][0] === vent.points[1][0], 'the relief valve stands straight over its nozzle');
  const [ft, fe, fic] = [symbolOf(drawn, 'pid-ft'), symbolOf(drawn, 'pid-fe'), symbolOf(drawn, 'pid-fic')];
  assert.ok(ft.y + ft.h < fe.y && Math.abs(middle(ft)[0] - middle(fe)[0]) < 0.5, 'FT stands over the orifice plate');
  assert.ok(fic.y + fic.h < ft.y, 'the controller stands over the field instruments');
  const tap = strokesOf(drawn).at(-2);
  assert.ok(tap.width < 3 && !tap.dash && near(tap.points[0], pinsOf(ft)[0]) && tap.points.at(-1)[1] > fe.y, 'a thin solid connection from FT down to the plate');
  for (const tag of ['TK-101', 'P-101', 'FV-101', 'E-101', 'PSV-101', '2"-P-102', 'FC']) assert.ok(drawn.shapes.some((s) => s.text === tag), `${tag} is written`);
});

test('no line passes through a symbol it does not join', () => {
  const equipment = { items: [item('a', { part: 'off-page' }), item('r', { part: 'reducer' }), item('y', { part: 'y-strainer' }), item('g', { part: 'pump-gear' }), item('x', { part: 'plate-exchanger' }), item('c', { part: 'column' }), item('k', { part: 'air-cooler' }), item('m', { part: 'mixer' })],
    links: [...chain(['a', 'r', 'y', 'g', 'x', 'c', 'k']), { from: 'c', to: 'm', fields: { line: 'process', fromPin: 2 } }] };
  for (const input of [sample, valvesInput, equipment]) {
    const drawn = scene('pid', input);
    const boxes = drawn.shapes.filter((s) => s.t === 'symbol');
    const ends = [...input.links.map((link) => [link.from, link.to]), ...input.items.filter((one) => one.fields.on).map((one) => [one.id, one.fields.on])];
    strokesOf(drawn).forEach((line, k) => {
      const runs = line.points.slice(1).map((p, n) => [line.points[n], p]);
      const hit = runs.flatMap(([a, b]) => boxes.filter((s) => !ends[k].includes(s.ref) && Math.max(a[0], b[0]) > s.x + 0.5 && Math.min(a[0], b[0]) < s.x + s.w - 0.5 && Math.max(a[1], b[1]) > s.y + 0.5 && Math.min(a[1], b[1]) < s.y + s.h - 0.5));
      assert.equal(hit.length, 0, `line ${k} passes through ${hit[0]?.ref}`);
    });
  }
});

const stubsAt = (drawn, symbol) => drawn.shapes.filter((s) => s.t === 'poly' && s.points.length === 2 && s.width === 2 && s.tone === 'ink').filter((s) => pinsOf(symbol).some((pin) => near(s.points[1], pin)));
const linkOf = (to, from) => sample.links.findIndex((link) => link.from === from && link.to === to);

test('every size is a whole ten, so the renderer’s scale (to a tenth) draws each symbol true to its pins', () => {
  for (const [name, size] of Object.entries(PID_SIZES)) assert.equal(size % 10, 0, name);
  for (const s of scene('pid', sample).shapes.filter((one) => one.t === 'symbol')) assert.equal(Math.round(s.w / 10) * 10, s.w, `${s.ref}: ${s.name}`);
  const [fe, before] = [symbolOf(scene('pid', sample), 'pid-fe'), strokesOf(scene('pid', sample))[linkOf('pid-fe', 'pid-ck')]];
  assert.ok(near(pinsOf(fe)[0], before.points.at(-1)) && fe.y + fe.h / 2 === before.points.at(-1)[1], 'the orifice plate’s leads are on its line');
});

test('the gate valve is Kuphaldt’s: flanged ends, the gate standing up between them; the generic valve is the bow-tie', () => {
  assert.ok(!/L/.test(SYMBOLS['gate-valve'].d) && SYMBOLS['gate-valve'].d.includes('M50 10V70'), 'bars only: no triangles');
  assert.equal(SYMBOLS.valve.d, 'M10 25L50 50L10 75Z M90 25L50 50L90 75Z');
  assert.ok(kind.choices.part.includes('valve') && PID_BODIES['gate-valve'] === 10, 'an actuator stands on the top of the gate');
  assert.equal(symbolOf(scene('pid', sample), 'pid-hv').name, 'gate-valve');
});

test('equipment draws only the nozzles a line meets; a relief valve’s outlet no line leaves is written ATM', () => {
  const drawn = scene('pid', sample);
  const used = { 'pid-tk': [1], 'pid-d': [0, 1, 2], 'pid-e': [0, 1, 2, 3], 'pid-out': [0], 'pid-cws': [1], 'pid-cwr': [0] };
  for (const [id, pins] of Object.entries(used)) {
    const symbol = symbolOf(drawn, id);
    const at = stubsAt(drawn, symbol).map((s) => pinsOf(symbol).findIndex((pin) => near(s.points[1], pin))).sort();
    assert.deepEqual(at, pins, `${id}: a nozzle at each pin a line meets, and no other`);
  }
  const [psv, atm] = [symbolOf(drawn, 'pid-psv'), drawn.shapes.find((s) => s.text === 'ATM')];
  assert.ok(atm && atm.x > pinsOf(psv)[1][0] && Math.abs(atm.y - pinsOf(psv)[1][1]) < TYPE.text, 'ATM past the open outlet');
  const piped = { items: [item('d', { part: 'vessel-horizontal' }), item('v', { part: 'relief-valve' }), item('f', { part: 'off-page' })], links: chain(['d', 'v', 'f']) };
  assert.ok(!scene('pid', piped).shapes.some((s) => s.text === 'ATM'), 'a piped outlet is not');
});

test('an off-page connector on a second line in or out of a piece stands straight off its nozzle, pointing the way it flows', () => {
  const drawn = scene('pid', sample);
  const [e, cws, cwr] = [symbolOf(drawn, 'pid-e'), symbolOf(drawn, 'pid-cws'), symbolOf(drawn, 'pid-cwr')];
  const [supply, back] = [strokesOf(drawn)[linkOf('pid-e', 'pid-cws')], strokesOf(drawn)[linkOf('pid-cwr', 'pid-e')]];
  assert.ok(cws.y + cws.h < e.y && cws.rotate === 90 && supply.points.length === 2 && near(supply.points[1], pinsOf(e)[2]), 'the supply over the shell’s top nozzle, pointing down into it');
  assert.ok(cwr.y > e.y + e.h && cwr.rotate === 90 && back.points.length === 2 && near(back.points[0], pinsOf(e)[3]), 'the return under its bottom nozzle, pointing away');
  const vapour = { items: [item('a', { part: 'off-page' }), item('d', { part: 'vessel-horizontal' }), item('b', { part: 'off-page' }), item('v', { part: 'off-page' })],
    links: [...chain(['a', 'd', 'b']), { from: 'd', to: 'v', fields: { line: 'process', fromPin: 2 } }] };
  const up = scene('pid', vapour);
  assert.ok(symbolOf(up, 'v').rotate === 270 && symbolOf(up, 'v').y + symbolOf(up, 'v').h < symbolOf(up, 'd').y, 'a line out of a top nozzle: over it, pointing up');
});

test('an instrument on a line stands over it and meets its stroke midway: TT-102 on 2"-P-106', () => {
  const drawn = scene('pid', sample);
  const [tt, line, tap] = [symbolOf(drawn, 'pid-tt'), strokesOf(drawn)[linkOf('pid-d', 'pid-e')], strokesOf(drawn).at(-1)];
  const [[x0, y], [x1]] = [line.points[0], line.points.at(-1)];
  const end = tap.points.at(-1);
  assert.ok(tap.points.length === 2 && end[0] > x0 && end[0] < x1 && Math.abs(end[1] - (y - 2)) < 0.11, 'on the top of the line’s stroke, between the cooler and the drum');
  assert.ok(Math.abs(middle(tt)[0] - end[0]) < 0.11 && near(tap.points[0], pinsOf(tt)[0]), 'straight down from TT-102');
});

test('the instrument rows stand as low as what is under them: the field row is the rise over FV-101’s actuator, not over the relief valve', () => {
  const drawn = scene('pid', sample);
  const [fy, actuator, psv] = [symbolOf(drawn, 'pid-fy'), symbolsOf(drawn, 'pid-fv')[1], symbolOf(drawn, 'pid-psv')];
  assert.ok(Math.abs(actuator.y + actuator.h * 0.05 - (fy.y + fy.h) - 60) < 0.5, 'the rise over the actuator’s top');
  for (const id of ['pid-ft', 'pid-fy', 'pid-tt']) assert.ok(symbolOf(drawn, id).y + symbolOf(drawn, id).h > psv.y, `${id} below the relief valve’s top`);
});

test('every piece of the sample is tagged; its words are at least text size and its signals in full ink, to read at 0.46', () => {
  assert.ok(sample.items.every((one) => one.fields.tag), 'the check valve too');
  const drawn = scene('pid', sample);
  const words = drawn.shapes.filter((s) => s.t === 'text');
  for (const text of ['2"-P-106', '101', '102', 'FC', 'ATM', 'NRV-101']) assert.ok(words.filter((s) => s.text === text).every((s) => s.size >= TYPE.text), text);
  for (const s of strokesOf(drawn)) assert.ok(s.width >= 2 && s.tone === 'ink', 'every line in full ink, 2 wide or more');
});

test('no word of the sample sits on a line', () => {
  const drawn = scene('pid', sample);
  const runs = strokesOf(drawn).flatMap((s) => s.points.slice(1).map((p, k) => [s.points[k], p]));
  for (const s of drawn.shapes.filter((one) => one.t === 'text')) {
    const w = textWidth(s.text, s.size);
    const x = s.x - (s.anchor === 'middle' ? w / 2 : s.anchor === 'end' ? w : 0);
    const hit = runs.find(([a, b]) => Math.max(a[0], b[0]) > x && Math.min(a[0], b[0]) < x + w && Math.max(a[1], b[1]) > s.y - s.size * 0.75 && Math.min(a[1], b[1]) < s.y);
    assert.equal(hit, undefined, `${s.text} sits on a line`);
  }
});
