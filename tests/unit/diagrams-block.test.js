// The control-system block diagram: transfer functions in blocks, signed summing junctions, take-off points, the
// feedback path beneath, a disturbance from above, the input and output at the ends, no signal through a block.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';

const sample = KINDS.find((kind) => kind.name === 'block').sample;
const drawn = scene('block', sample);
const boxes = drawn.shapes.filter((s) => s.t === 'box');
const texts = drawn.shapes.filter((s) => s.t === 'text');
const groups = drawn.shapes.filter((s) => s.t === 'area' && s.dash === 'dashed');
const signals = drawn.shapes.filter((s) => s.t === 'line' && s.ends?.[1] === 'arrow');
const signs = texts.filter((s) => ['+', '−'].includes(s.text));
const boxOf = (id, shapes = boxes) => shapes.find((s) => s.ref === id);
const itemOf = (id) => sample.items.find((item) => item.id === id);
/** An end signal: its words, and the clear area under them that stands for its card. */
const endOf = (id) => ({ words: texts.find((s) => s.text === itemOf(id).title), area: drawn.shapes.find((s) => s.t === 'area' && s.ref === id) });
/** The box words take (anchored as drawn), for checking what they stand clear of. */
const wordBox = (s) => { const w = s.text.length * s.size * 0.56; const x = s.anchor === 'end' ? s.x - w : s.anchor === 'middle' ? s.x - w / 2 : s.x; return { x, y: s.y - s.size * 0.75, w, h: s.size * 0.95 }; };
const ending = (box) => signals.find((line) => { const [x, y] = line.points.at(-1); return x >= box.x - 1 && x <= box.x + box.w + 1 && y >= box.y - 1 && y <= box.y + box.h + 1; });

/** Whether a segment runs through a box (its edge excepted). */
const through = ([x0, y0], [x1, y1], b) => Math.max(x0, x1) > b.x + 1 && Math.min(x0, x1) < b.x + b.w - 1 && Math.max(y0, y1) > b.y + 1 && Math.min(y0, y1) < b.y + b.h - 1;

test('every block of a group sits inside that group\'s dashed boundary, named for it, and outside the others', () => {
  assert.deepEqual(groups.map((g) => g.title), ['Drive electronics', 'Mechanics']);
  for (const item of sample.items.filter((one) => boxOf(one.id))) {
    const box = boxOf(item.id);
    for (const group of groups) {
      const inside = box.x > group.x && box.x + box.w < group.x + group.w && box.y > group.y && box.y + box.h < group.y + group.h;
      assert.equal(inside, item.fields?.group === group.title, `${item.id} and ${group.title}`);
    }
  }
});

test('a block holds its transfer function, its name small above it', () => {
  const ctrl = boxOf('bd-ctrl');
  assert.deepEqual([ctrl.title, ctrl.over, ctrl.italic, ctrl.shape], ['Kp + Ki/s', 'Controller Gc(s)', true, 'rect']);
});

test('the input R(s) and the output C(s) are bare words at the ends of their arrows, leftmost and rightmost, each over an area standing for its card', () => {
  const [input, output] = [endOf('bd-ref'), endOf('bd-speed')];
  assert.ok(input.words && output.words && input.area && output.area, 'words, and areas standing for their cards');
  assert.ok(input.area.fill === 0 && input.area.stroke === false, 'the area is clear');
  assert.equal(drawn.shapes.filter((s) => s.t === 'plate').length, 0, 'no plates');
  for (const box of boxes) assert.ok(input.words.x < box.x && output.words.x > box.x + box.w, box.title);
  const from = signals.find((line) => line.points[0][0] === input.area.x + input.area.w);
  assert.ok(from && from.points[0][0] > input.words.x, 'the input\'s arrow starts past its words');
  const into = signals.find((line) => line.points.at(-1)[0] === output.area.x);
  assert.ok(into && into.points.at(-1)[0] < output.words.x, 'the output\'s arrowhead stops short of its words');
});

test('summing junctions are circles, each input signed bold and large beside its arrowhead, each named beside its circle', () => {
  for (const id of ['bd-error', 'bd-torque']) assert.equal(boxOf(id).shape, 'circle', id);
  const near = (id) => signs.filter((s) => Math.hypot(s.x - (boxOf(id).x + 20), s.y - (boxOf(id).y + 20)) < 50).map((s) => s.text).sort();
  assert.deepEqual(near('bd-error'), ['+', '−']);
  assert.deepEqual(near('bd-torque'), ['+', '−']);
  assert.ok(signs.every((s) => s.size >= 24 && s.weight === 700), 'signs bold, larger than body type');
  for (const id of ['bd-error', 'bd-torque']) {
    const name = texts.find((s) => s.text === itemOf(id).title);
    assert.ok(name && Math.hypot(name.x - (boxOf(id).x + 20), name.y - (boxOf(id).y + 20)) < 90, `${id} is named beside its circle`);
    for (const line of signals) for (let k = 1; k < line.points.length; k += 1) assert.ok(!through(line.points[k - 1], line.points[k], wordBox(name)), `a signal runs through ${name.text}`);
  }
});

test('the disturbance comes straight down into the junction it enters, its words above everything', () => {
  const [load, torque] = [endOf('bd-load').words, boxOf('bd-torque')];
  const line = ending(torque && { ...torque, h: 2 });
  assert.ok(line && line.points.length === 2 && line.points[0][0] === line.points[1][0], 'a straight drop');
  assert.ok(Math.abs(line.points[0][0] - load.x) < 1 && load.anchor === 'middle' && load.y < line.points[0][1] && load.y < Math.min(...boxes.map((b) => b.y)), 'from its words above');
  assert.ok(signs.some((s) => s.text === '−' && s.y < torque.y), 'signed −');
});

test('the feedback path stands beneath: its block entered from the right, its signal back into the junction from below', () => {
  const [tach, error] = [boxOf('bd-tach'), boxOf('bd-error')];
  const forward = boxes.filter((b) => b !== tach);
  assert.ok(tach.y > Math.max(...forward.map((b) => b.y + b.h)), 'beneath the forward path');
  const into = ending(tach);
  assert.ok(into.points.at(-2)[0] > into.points.at(-1)[0] && into.points.at(-1)[0] === tach.x + tach.w, 'entering its right side, running left');
  const back = signals.find((line) => line.points[0][0] === tach.x);
  assert.deepEqual([back.points.at(-1)[0], back.points.at(-1)[1]], [error.x + error.w / 2, error.y + error.h], 'up into the junction\'s bottom');
});

test('the output and the feedback part at a take-off dot on the gearbox\'s output', () => {
  const gear = boxOf('bd-gear');
  const dots = drawn.shapes.filter((s) => s.t === 'dot');
  assert.equal(dots.length, 1);
  assert.equal(dots[0].y, gear.y + gear.h / 2);
  assert.ok(dots[0].x > gear.x + gear.w && dots[0].x < endOf('bd-speed').words.x);
});

test('every signal runs at right angles through no block, and its name stands beside its arrow at body size, on no line', () => {
  assert.equal(signals.length, sample.links.length);
  for (const line of signals) {
    const pts = line.points;
    for (let k = 1; k < pts.length; k += 1) assert.ok(pts[k][0] === pts[k - 1][0] || pts[k][1] === pts[k - 1][1], 'right angles');
    for (const box of boxes) for (let k = 1; k < pts.length; k += 1) assert.ok(!through(pts[k - 1], pts[k], box), `a signal runs through ${box.title}`);
  }
  const labels = sample.links.filter((link) => link.label).map((link) => link.label);
  const words = texts.filter((s) => labels.includes(s.text));
  assert.deepEqual(words.map((s) => s.text).sort(), [...labels].sort());
  for (const word of words) {
    assert.equal(word.size, 15);
    for (const line of signals) for (let k = 1; k < line.points.length; k += 1) assert.ok(!through(line.points[k - 1], line.points[k], wordBox(word)), `a signal runs through ${word.text}`);
  }
});

test('an inner unity loop runs nearer the forward path than an outer loop through H(s); a cross in each junction on asking', () => {
  const loops = scene('block', {
    items: [
      { id: 'r', title: 'R(s)', fields: { role: 'input' } }, { id: 's1', title: 'outer', fields: { role: 'sum' } },
      { id: 'g1', title: 'G1(s)', fields: { tf: 'K' } }, { id: 's2', title: 'inner', fields: { role: 'sum' } },
      { id: 'g2', title: 'G2(s)', fields: { tf: '1/s' } }, { id: 'y', title: 'Y(s)', fields: { role: 'output' } },
      { id: 'h', title: 'H(s)', fields: { role: 'feedback', tf: 'Kh' } }
    ],
    links: [
      { from: 'r', to: 's1' }, { from: 's1', to: 'g1' }, { from: 'g1', to: 's2' }, { from: 's2', to: 'g2' }, { from: 'g2', to: 'y' },
      { from: 'g2', to: 's2', fields: { sign: '-' } }, { from: 'g2', to: 'h' }, { from: 'h', to: 's1', fields: { sign: '-' } }
    ],
    options: { cross: true }
  });
  const [blocks, lines] = [loops.shapes.filter((s) => s.t === 'box'), loops.shapes.filter((s) => s.t === 'line')];
  const h = blocks.find((b) => b.ref === 'h');
  const s2 = blocks.find((b) => b.ref === 's2');
  const inner = lines.find((line) => line.points.at(-1)[0] === s2.x + s2.w / 2 && line.points.at(-1)[1] === s2.y + s2.h);
  assert.ok(Math.max(...inner.points.map(([, y]) => y)) < h.y, 'the inner loop runs above the H(s) row');
  for (const line of lines) for (const box of blocks) for (let k = 1; k < line.points.length; k += 1) assert.ok(!through(line.points[k - 1], line.points[k], box), `through ${box.title}`);
  assert.equal(loops.shapes.filter((s) => s.t === 'poly').length, 4, 'two crosses');
});

test('a signal that skips past a block goes round it, not through it', () => {
  const skip = scene('block', {
    items: [{ id: 'a', title: 'Source', fields: { role: 'input' } }, { id: 'b', title: 'Filter' }, { id: 'c', title: 'Mixer' }, { id: 'd', title: 'Out', fields: { role: 'output' } }],
    links: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'a', to: 'c', label: 'bypass' }, { from: 'c', to: 'd' }]
  });
  const [blocks, lines] = [skip.shapes.filter((s) => s.t === 'box'), skip.shapes.filter((s) => s.t === 'line')];
  for (const line of lines) for (const box of blocks) for (let k = 1; k < line.points.length; k += 1) assert.ok(!through(line.points[k - 1], line.points[k], box), `through ${box.title}`);
});

test('the kind declares every value it draws', () => {
  const kind = KINDS.find((one) => one.name === 'block');
  for (const item of sample.items) if (item.fields?.role) assert.ok(kind.choices.role.includes(item.fields.role), item.fields.role);
  for (const link of sample.links) if (link.fields?.sign) assert.ok(kind.choices.sign.includes(link.fields.sign), link.fields.sign);
});

test('the same diagram draws the same way every time', () => {
  assert.deepEqual(scene('block', sample), drawn);
});
