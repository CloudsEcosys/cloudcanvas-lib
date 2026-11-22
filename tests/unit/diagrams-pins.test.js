// Pins in the diagram layouts: a box the person dragged stands where they left it, and its band makes room for it.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';
import { layered, pinned, tidyTree } from '../../diagrams/layout.js';

const GAP = 30;
const box = (x, y, w = 50, h = 40) => ({ x, y, w, h });
// Two bands across the page: a b c d level at the top, e f level below them, each GAP apart.
const bands = () => new Map([
  ['a', box(0, 0)], ['b', box(80, 0)], ['c', box(160, 0)], ['d', box(240, 0)],
  ['e', box(0, 100)], ['f', box(80, 100)]
]);
const turned = (at) => new Map([...at].map(([id, b]) => [id, { ...b, x: b.y, y: b.x, w: b.h, h: b.w }]));
const clear = (one, other, gap, [lead, span] = ['x', 'w']) => one[lead] + one[span] + gap <= other[lead] || other[lead] + other[span] + gap <= one[lead];
const orderOf = (at, ids, lead = 'x') => [...ids].sort((p, q) => at.get(p)[lead] - at.get(q)[lead]);
const sceneBox = (drawn, id) => drawn.shapes.find((s) => s.t === 'box' && s.ref === id && !s.dash);
const sampleOf = (name) => KINDS.find((kind) => kind.name === name).sample;
const drawPinned = (name, pins) => scene(name, { ...sampleOf(name), options: { ...sampleOf(name).options, pins } });

// A small tree and a small flow, laid out with and without pins.
const kids = new Map([['r', ['p', 'q']], ['p', ['p1', 'p2']], ['q', ['q1']], ['p1', []], ['p2', []], ['q1', []]]);
const sizeOf = (id) => ({ w: 60 + id.length * 10, h: 30 + id.length * 4 });
const flowIds = ['s', 'm', 'n', 'o', 't'];
const flowLinks = [['s', 'm'], ['s', 'n'], ['s', 'o'], ['m', 't'], ['n', 't'], ['o', 't']].map(([from, to]) => ({ from, to }));
const laidOut = (result) => JSON.stringify({ at: [...result.at], size: result.size, rank: result.rank ? [...result.rank] : null });

test('a pinned box stands exactly at its pin, its size and the rest of it as laid out', () => {
  const at = bands();
  const out = pinned(at, { b: { x: 175, y: 10 } }, { dir: 'down', gap: GAP });
  assert.deepEqual(out.get('b'), { x: 175, y: 10, w: 50, h: 40 });
  const ranked = new Map([['k', { ...box(0, 0), rank: 2 }]]);
  assert.deepEqual(pinned(ranked, { k: { x: 7, y: 9 } }).get('k'), { x: 7, y: 9, w: 50, h: 40, rank: 2 });
  assert.deepEqual(at.get('b'), box(80, 0), 'the places given are not changed');
});

test('the boxes in its band clear it by the gap, keep their order, and move no further than they must', () => {
  const out = pinned(bands(), { b: { x: 175, y: 10 } }, { dir: 'down', gap: GAP });
  for (const id of ['a', 'c', 'd']) assert.ok(clear(out.get(id), out.get('b'), GAP), `${id} clears the pinned box`);
  assert.deepEqual(orderOf(out, ['a', 'c', 'd']), ['a', 'c', 'd']);
  assert.deepEqual(out.get('a'), box(0, 0), 'a box already clear stays');
  assert.equal(out.get('c').x, 175 - GAP - 50, 'its middle stood before the pin: it moves back just clear of it');
  assert.equal(out.get('d').x, 175 + 50 + GAP, 'its middle stood past the pin: it moves on just clear of it');
  for (const id of ['a', 'c', 'd']) assert.equal(out.get(id).y, 0, `${id} moves only along its band`);
});

test('boxes in other bands do not move', () => {
  const [at, out] = [bands(), pinned(bands(), { b: { x: 0, y: 70 } }, { dir: 'down', gap: GAP })];
  assert.deepEqual(out.get('e'), at.get('e'));
  assert.deepEqual(out.get('f'), at.get('f'));
  assert.deepEqual([...out.keys()], [...at.keys()], 'every box is still there, in the same order');
});

test('it holds the same way when the layout runs to the right: its band is a column, and it moves down or up', () => {
  const pins = { b: { x: 10, y: 175 } };
  const out = pinned(turned(bands()), pins, { dir: 'right', gap: GAP });
  const down = pinned(bands(), { b: { x: 175, y: 10 } }, { dir: 'down', gap: GAP });
  assert.deepEqual(out, turned(down));
  for (const id of ['a', 'c', 'd']) assert.ok(clear(out.get(id), out.get('b'), GAP, ['y', 'h']), `${id} clears the pinned box`);
});

test('two pins in one band: both stand at their pins, and the box between them clears both', () => {
  const out = pinned(bands(), { b: { x: 120, y: 0 }, d: { x: 320, y: 0 } }, { dir: 'down', gap: GAP });
  assert.deepEqual([out.get('b').x, out.get('d').x], [120, 320]);
  for (const id of ['b', 'd']) for (const other of ['a', 'c']) assert.ok(clear(out.get(other), out.get(id), GAP), `${other} clears ${id}`);
  assert.deepEqual(orderOf(out, ['a', 'b', 'c', 'd']), ['a', 'b', 'c', 'd']);
  assert.equal(out.get('c').x, 120 + 50 + GAP);
});

test('a pin naming no box, or not at a finite place, is ignored', () => {
  const at = bands();
  assert.equal(pinned(at, { nobody: { x: 5, y: 5 } }, { gap: GAP }), at);
  assert.equal(pinned(at, { b: { x: '5', y: 5 }, c: { x: NaN, y: 0 }, d: null }, { gap: GAP }), at);
  const known = pinned(at, { b: { x: 175, y: 10 } }, { gap: GAP });
  assert.deepEqual(pinned(at, { b: { x: 175, y: 10 }, nobody: { x: 5, y: 5 } }, { gap: GAP }), known);
});

test('without pins nothing changes: the places given back as they were, the tidy tree and the layered graph the same to the byte', () => {
  const at = bands();
  assert.equal(pinned(at, undefined), at);
  assert.equal(pinned(at, {}), at);
  for (const dir of ['down', 'right']) {
    const plain = laidOut(tidyTree(['r'], kids, sizeOf, { dir, gap: 18, level: 60 }));
    for (const pins of [undefined, {}]) assert.equal(laidOut(tidyTree(['r'], kids, sizeOf, { dir, gap: 18, level: 60, pins })), plain, `tidy tree ${dir}`);
    const flat = laidOut(layered(flowIds, flowLinks, sizeOf, { dir, gap: 24 }));
    for (const pins of [undefined, {}]) assert.equal(laidOut(layered(flowIds, flowLinks, sizeOf, { dir, gap: 24, pins })), flat, `layered ${dir}`);
  }
});

test('the tidy tree and the layered graph hold their pins: the box at its pin, its level cleared, the other levels as before', () => {
  const tree = tidyTree(['r'], kids, sizeOf, { gap: 18, level: 60 });
  const held = tidyTree(['r'], kids, sizeOf, { gap: 18, level: 60, pins: { p2: { x: 0, y: tree.at.get('p2').y } } });
  assert.deepEqual(held.at.get('p2'), { ...tree.at.get('p2'), x: 0 });
  for (const id of ['p1', 'q1']) assert.ok(clear(held.at.get(id), held.at.get('p2'), 18), `${id} clears p2`);
  for (const id of ['r', 'p', 'q']) assert.deepEqual(held.at.get(id), tree.at.get(id), `${id} is on another level`);
  assert.equal(held.size.w, Math.max(...[...held.at.values()].map((b) => b.x + b.w)), 'the size holds the boxes where they now stand');
  const flow = layered(flowIds, flowLinks, sizeOf, { dir: 'right', gap: 24 });
  const pin = { x: flow.at.get('o').x, y: 0 };
  const moved = layered(flowIds, flowLinks, sizeOf, { dir: 'right', gap: 24, pins: { o: pin } });
  assert.deepEqual(moved.at.get('o'), { ...flow.at.get('o'), ...pin });
  for (const id of ['m', 'n']) assert.ok(clear(moved.at.get(id), moved.at.get('o'), 24, ['y', 'h']), `${id} clears o`);
  for (const id of ['s', 't']) assert.deepEqual(moved.at.get(id), flow.at.get(id), `${id} is in another rank`);
});

test('a tree drawn with a pin: the item\'s box stands at its pin in the scene, and its branches run to it there', () => {
  const pin = { x: 108, y: 254 };
  const drawn = drawPinned('tree', { 'tr-hierarchy': pin });
  const placed = sceneBox(drawn, 'tr-hierarchy');
  assert.deepEqual([placed.x, placed.y], [pin.x, pin.y]);
  const lines = drawn.shapes.filter((s) => s.t === 'line');
  assert.ok(lines.some((line) => line.points.at(-1)[0] === placed.x + placed.w / 2 && line.points.at(-1)[1] === placed.y), 'the branch into it meets its top');
  assert.ok(lines.some((line) => line.points[0][0] === placed.x + placed.w / 2 && line.points[0][1] === placed.y + placed.h), 'the branches out of it leave its foot');
  const level = ['tr-structure', 'tr-data', 'tr-process'].map((id) => sceneBox(drawPinned('tree', {}), id));
  assert.deepEqual(['tr-structure', 'tr-data', 'tr-process'].map((id) => sceneBox(drawn, id)), level, 'the level above is where it was');
});

test('a PERT chart drawn with a pin: the activity\'s box stands at its pin in the scene, and its relations reach it there', () => {
  const pin = { x: 394, y: 195 };
  const drawn = drawPinned('pert', { 'pt-design': pin });
  const placed = sceneBox(drawn, 'pt-design');
  assert.deepEqual([placed.x, placed.y], [pin.x, pin.y]);
  const side = ([x, y]) => (x === placed.x || x === placed.x + placed.w) && y >= placed.y && y <= placed.y + placed.h;
  const ends = drawn.shapes.filter((s) => s.t === 'line').flatMap((line) => [line.points[0], line.points.at(-1)]);
  assert.ok(ends.some(([x, y]) => x === placed.x && side([x, y])), 'a relation arrives at its left side');
  assert.ok(ends.some(([x, y]) => x === placed.x + placed.w && side([x, y])), 'a relation leaves its right side');
});
