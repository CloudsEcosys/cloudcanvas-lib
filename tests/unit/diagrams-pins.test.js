// Pins in the diagram layouts: a box the person dragged stands where they left it, and its band makes room for it.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';
import { heldScene, layered, pinned, tidyTree } from '../../diagrams/layout.js';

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
const drawPinned = (name, pins, options = {}) => scene(name, { ...sampleOf(name), options: { ...sampleOf(name).options, ...options, pins } });
const near = (a, b) => Math.abs(a - b) < 1e-6;
const within = (v, low, high) => v > low - 1e-6 && v < high + 1e-6;
const onEdge = ([x, y], b) => ((near(x, b.x) || near(x, b.x + b.w)) && within(y, b.y, b.y + b.h)) || ((near(y, b.y) || near(y, b.y + b.h)) && within(x, b.x, b.x + b.w));
const outside = ([x, y], b) => !within(x, b.x, b.x + b.w) || !within(y, b.y, b.y + b.h);
// The lines that meet a box: an end on its edge, running out from it (not a box's own rule inside it).
const linesTo = (drawn, b) => drawn.shapes.filter((s) => s.t === 'line' && [s.points[0], s.points.at(-1)].some((p) => onEdge(p, b)) && s.points.some((p) => outside(p, b)));
// The box round everything drawn for an item (the shapes that stand for it; its words aside).
const drawnBox = (drawn, id) => {
  const corners = drawn.shapes.filter((s) => s.ref === id).flatMap((s) => (s.t === 'poly' ? s.points : s.t === 'dot' ? [[s.x - s.r, s.y - s.r], [s.x + s.r, s.y + s.r]] : [[s.x, s.y], [s.x + s.w, s.y + s.h]]));
  const [x, y] = [Math.min(...corners.map(([px]) => px)), Math.min(...corners.map(([, py]) => py))];
  return { x, y, w: Math.max(...corners.map(([px]) => px)) - x, h: Math.max(...corners.map(([, py]) => py)) - y };
};
// Where a shape stood in a scene drawn without pins, moved by (dx, dy) and rounded: a pin a person might leave.
const pinNear = (shape, dx, dy) => ({ x: Math.round(shape.x + dx), y: Math.round(shape.y + dy) });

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

for (const dir of ['down', 'right', 'up', 'left']) {
  test(`a tree drawn ${dir} with pins: each pinned node's box stands at its pin in the scene, and its branches meet it there`, () => {
    const plain = drawPinned('tree', undefined, { dir });
    // The root has three children: unpinned, it would be moved over the middle one.
    const pins = { 'tr-diagram': pinNear(sceneBox(plain, 'tr-diagram'), 37, 23), 'tr-hierarchy': pinNear(sceneBox(plain, 'tr-hierarchy'), 31, 19) };
    const drawn = drawPinned('tree', pins, { dir });
    for (const [id, pin] of Object.entries(pins)) {
      const placed = sceneBox(drawn, id);
      assert.deepEqual([placed.x, placed.y], [pin.x, pin.y], `${id} at its pin`);
      assert.ok(linesTo(drawn, placed).length >= 2, `${id}'s branches meet it`);
    }
  });
}

test('a decision tree drawn with pins: each pinned node\'s symbol stands at its pin, a decision no longer moved level with its choice', () => {
  const plain = drawPinned('decision', undefined);
  const pins = { 'dt-fix': pinNear(sceneBox(plain, 'dt-fix'), -40, 33), 'dt-today': pinNear(sceneBox(plain, 'dt-today'), 25, -30) };
  const drawn = drawPinned('decision', pins);
  for (const [id, pin] of Object.entries(pins)) {
    const placed = sceneBox(drawn, id);
    assert.deepEqual([placed.x, placed.y], [pin.x, pin.y], `${id} at its pin`);
    assert.ok(linesTo(drawn, placed).length >= 2, `its branch in and its fork out meet ${id}`);
  }
});

test('a workflow drawn with pins: each pinned step\'s box stands at its pin, though each part and the whole move after they are laid out', () => {
  const plain = drawPinned('workflow', undefined);
  // wf-build stands in the first part, wf-done in the second: each part is moved to stand beside the one before.
  const pins = { 'wf-build': pinNear(sceneBox(plain, 'wf-build'), 33, 21), 'wf-done': pinNear(sceneBox(plain, 'wf-done'), -27, 15) };
  const drawn = drawPinned('workflow', pins);
  for (const [id, pin] of Object.entries(pins)) {
    const placed = sceneBox(drawn, id);
    assert.deepEqual([placed.x, placed.y], [pin.x, pin.y], `${id} at its pin`);
    assert.ok(linesTo(drawn, placed).length >= 1, `a flow line meets ${id}`);
  }
});

test('a decision tree drawn with a pinned end: the box round its triangle stands at its pin, its branch in meeting it', () => {
  const pin = pinNear(drawnBox(drawPinned('decision', undefined), 'dt-clean'), -60, 41);
  const drawn = drawPinned('decision', { 'dt-clean': pin });
  const placed = drawnBox(drawn, 'dt-clean');
  assert.deepEqual([placed.x, placed.y], [pin.x, pin.y]);
  assert.ok(linesTo(drawn, placed).length >= 1, 'its branch meets it');
});

for (const [id, what] of [['wf-each', 'an outlined symbol (a loop limit)'], ['wf-logs', 'a stack of three documents']]) {
  test(`a workflow drawn with ${what} pinned: the box round everything drawn for it stands at its pin`, () => {
    const pin = pinNear(drawnBox(drawPinned('workflow', undefined), id), 29, 17);
    const drawn = drawPinned('workflow', { [id]: pin });
    const placed = drawnBox(drawn, id);
    assert.deepEqual([placed.x, placed.y], [pin.x, pin.y]);
    assert.ok(linesTo(drawn, placed).length >= 1, `a flow line meets ${id}`);
  });
}

// Each of these pins moves the lines beside its step (a loop's way back, a line round its part's edge), and with them
// where its part stands: the part stands where the pin says, the drawing given room before it when it needs it.
for (const [dir, id, dy] of [['down', 'wf-each', 150], ['down', 'wf-record', 100], ['right', 'wf-review', 150]]) {
  test(`a workflow drawn ${dir} with ${id} pinned ${dy} below its place: the box round everything drawn for it stands at its pin`, () => {
    const pin = pinNear(drawnBox(drawPinned('workflow', undefined, { dir }), id), 0, dy);
    const placed = drawnBox(drawPinned('workflow', { [id]: pin }, { dir }), id);
    assert.deepEqual([placed.x, placed.y], [pin.x, pin.y]);
  });
}

// Records the limit of 4 drawings for pins held together; the joint-pins task tightens it to exact.
test('a workflow drawn down with two pins at once: each lands within 12 px of its pin', () => {
  const plain = drawPinned('workflow', undefined);
  const pins = { 'wf-more': pinNear(drawnBox(plain, 'wf-more'), 0, 0), 'wf-review': pinNear(drawnBox(plain, 'wf-review'), 15, 120) };
  const drawn = drawPinned('workflow', pins);
  for (const [id, pin] of Object.entries(pins)) {
    const placed = drawnBox(drawn, id);
    assert.ok(Math.abs(placed.x - pin.x) <= 12 && Math.abs(placed.y - pin.y) <= 12, `${id} within 12 px of its pin`);
  }
});

test('a workflow drawn with a parallel-mode bar pinned: its y holds the pin, its x follows the steps it joins', () => {
  const plain = drawnBox(drawPinned('workflow', undefined), 'wf-split');
  const [one, other] = [pinNear(plain, 40, 23), pinNear(plain, -90, 23)];
  const [a, b] = [drawnBox(drawPinned('workflow', { 'wf-split': one }), 'wf-split'), drawnBox(drawPinned('workflow', { 'wf-split': other }), 'wf-split')];
  assert.deepEqual([a.y, b.y], [one.y, other.y], 'the bar stands where the pin says along the flow');
  assert.equal(a.x, b.x, 'across, it reaches over the steps it joins wherever the pin says');
  assert.notEqual(a.x, one.x);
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

test('a PERT chart with a line left of its first activity: the whole moves right, and the pinned box still stands at its pin', () => {
  const chart = (pins) => ({
    title: 'Release',
    items: [['a', 'Plan', 3], ['b', 'Draft', 4], ['c', 'Check', 2], ['d', 'Ship', 1]].map(([id, title, days]) => ({ id, title, fields: { days } })),
    links: [{ from: 'a', to: 'b', fields: { type: 'SS' } }, { from: 'a', to: 'c' }, { from: 'b', to: 'd' }, { from: 'c', to: 'd' }],
    options: { pins }
  });
  const pin = { x: 450, y: 220 };
  const drawn = scene('pert', chart({ c: pin }));
  const first = sceneBox(drawn, 'a');
  const xs = drawn.shapes.filter((s) => s.t === 'line').flatMap((line) => line.points.map(([x]) => x));
  assert.ok(Math.min(...xs) < first.x, 'the start-to-start line runs out left of the first activity');
  const placed = sceneBox(drawn, 'c');
  assert.deepEqual([placed.x, placed.y], [pin.x, pin.y]);
  assert.ok(linesTo(drawn, placed).length >= 2, 'its relations in and out meet it');
});

test('a scene moved after it is laid out holds its pins: each moved back and drawn again, the nearest kept when one cannot be held', () => {
  // A drawing moved so its leftmost box stands at 0, as a kind moves its whole scene onto the page.
  const base = new Map([['a', box(-20, 0)], ['b', box(100, 0)], ['c', box(-20, 100)]]);
  let draws = 0;
  const draw = (pins) => {
    draws += 1;
    const at = pinned(base, pins, { gap: 10 });
    const left = Math.min(...[...at.values()].map((b) => b.x));
    const boxes = new Map([...at].map(([id, b]) => [id, { ...b, x: b.x - left }]));
    return { scene: boxes, boxes };
  };
  assert.deepEqual(heldScene(draw, undefined), draw(undefined).scene);
  draws = 0;
  heldScene(draw, {});
  assert.equal(draws, 1, 'without pins it draws once');
  assert.deepEqual(heldScene(draw, { b: { x: 150, y: 0 } }).get('b'), { x: 150, y: 0, w: 50, h: 40 });
  assert.equal(heldScene(draw, { a: { x: -10, y: 0 } }).get('a').x, 0, 'no box stands left of the page: the nearest it can be');
});
