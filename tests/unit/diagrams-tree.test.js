// The tree diagram kind: a hierarchy or classification, its branches labelled, root, internal nodes and leaves apart, any way round.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';
import { TYPE, textWidth } from '../../diagrams/scene.js';

const kind = KINDS.find((each) => each.name === 'tree');
const sample = kind.sample;
const boxes = (drawn) => drawn.shapes.filter((s) => s.t === 'box');
const lines = (drawn) => drawn.shapes.filter((s) => s.t === 'line');
const plates = (drawn) => drawn.shapes.filter((s) => s.t === 'plate');
const boxOf = (drawn, id) => boxes(drawn).find((s) => s.ref === id && !s.dash);
const stubOf = (drawn, id) => boxes(drawn).find((s) => s.ref === id && s.dash);
const overlap = (a, b) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
const parentOf = (item) => item.fields?.parent;
const leaves = sample.items.filter((item) => !sample.items.some((other) => parentOf(other) === item.id) && !item.fields?.more);
const rectOf = (plate) => {
  const w = textWidth(plate.text, TYPE.small) + 12;
  return { x: plate.x - w / 2, y: plate.y - 11, w, h: 22, text: plate.text };
};
const inside = ([x, y], box) => x > box.x + 1 && x < box.x + box.w - 1 && y > box.y + 1 && y < box.y + box.h - 1;
const along = ([[x0, y0], [x1, y1]], t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
const square = (line) => line.points.slice(1).every(([x, y], k) => x === line.points[k][0] || y === line.points[k][1]);
const centre = (box) => [box.x + box.w / 2, box.y + box.h / 2];

test('the kind declares its standard, fields and choices', () => {
  assert.match(kind.standard, /node-link tree/);
  for (const field of ['parent', 'branch', 'order', 'more', 'collapsed']) assert.ok(kind.fields[field], field);
  assert.deepEqual(kind.choices.collapsed, [false, true]);
  assert.deepEqual(kind.options, { dir: 'down', line: 'straight' });
});

test('leaves are pills in a tone of their own; the root and the internal nodes are not', () => {
  const drawn = scene('tree', sample);
  const leafTones = new Set(leaves.map((item) => boxOf(drawn, item.id).tone));
  assert.equal(leafTones.size, 1, 'every leaf shares one tone');
  for (const item of sample.items.filter((each) => !leaves.includes(each))) {
    assert.ok(!leafTones.has(boxOf(drawn, item.id).tone), `${item.id} is not toned as a leaf`);
    assert.notEqual(boxOf(drawn, item.id).shape, 'pill', item.id);
  }
  for (const item of leaves) assert.equal(boxOf(drawn, item.id).shape, 'pill', item.id);
  assert.notEqual(boxOf(drawn, 'tr-diagram').tone, boxOf(drawn, 'tr-structure').tone, 'the root stands apart from the internal nodes');
});

test('every branch\'s words are on a plate on it, near the node it leads to, clear of every node and of each other', () => {
  const drawn = scene('tree', sample);
  const words = plates(drawn).filter((plate) => !/more$/.test(plate.text));
  for (const item of sample.items.filter(parentOf)) {
    const plate = words.find((each) => each.text === item.fields.branch);
    assert.ok(plate, `the words "${item.fields.branch}" are drawn`);
    const [up, down] = [boxOf(drawn, parentOf(item)), boxOf(drawn, item.id)];
    assert.ok(plate.y > up.y + up.h && plate.y < down.y && down.y - plate.y < plate.y - (up.y + up.h), `"${plate.text}" sits nearer ${item.id}`);
  }
  const rects = plates(drawn).map(rectOf);
  for (const rect of rects) for (const box of boxes(drawn)) assert.ok(!overlap(rect, box), `"${rect.text}" sits on ${box.ref}`);
  for (const [k, a] of rects.entries()) for (const b of rects.slice(k + 1)) assert.ok(!overlap(a, b), `"${a.text}" and "${b.text}" overlap`);
  assert.ok(!lines(drawn).some((line) => line.label), 'no words ride on a line of no length');
});

test('the words come from the link\'s label when the item names none', () => {
  const items = [{ id: 'r', title: 'Animal' }, { id: 'a', title: 'Bird' }, { id: 'b', title: 'Fish' }];
  const drawn = scene('tree', { items, links: [{ from: 'r', to: 'a', label: 'flies' }, { from: 'r', to: 'b', label: 'swims' }] });
  assert.deepEqual(plates(drawn).map((plate) => plate.text).sort(), ['flies', 'swims']);
});

test('siblings stand in their order, those with none after them as they came', () => {
  const drawn = scene('tree', sample);
  const xs = ['tr-structure', 'tr-process', 'tr-data'].map((id) => boxOf(drawn, id).x);
  assert.deepEqual([...xs].sort((a, b) => a - b), xs, 'Structure (1), Process (2), Data (3), left to right');
  const items = [{ id: 'r', title: 'Root' }, { id: 'a', title: 'A', fields: { parent: 'r' } }, { id: 'b', title: 'B', fields: { parent: 'r', order: 1 } }];
  const own = scene('tree', { items });
  assert.ok(boxOf(own, 'b').x < boxOf(own, 'a').x, 'B, ordered, comes before A, which names no order');
});

test('"+n more" sums up what is not shown: a small dashed pill at title size on a dashed branch, standing for the item it hangs from', () => {
  const drawn = scene('tree', sample);
  const stub = stubOf(drawn, 'tr-swimlane');
  assert.ok(stub, 'the stub is drawn');
  assert.deepEqual([stub.title, stub.shape, stub.dash, stub.tone], ['+3 more', 'pill', 'dashed', 'grey']);
  const box = boxOf(drawn, 'tr-swimlane');
  assert.ok(stub.y > box.y + box.h, 'it stands under the item');
  assert.ok(lines(drawn).some((line) => line.dash === 'dashed' && Math.abs(line.points.at(-1)[0] - centre(stub)[0]) < 1 && Math.abs(line.points.at(-1)[1] - stub.y) < 1), 'a dashed branch runs to it');
  assert.equal(box.shape, 'round', 'an item with hidden items under it is an internal node');
  assert.ok(!plates(drawn).some((plate) => /more$/.test(plate.text)), 'no stub is a small plate');
});

test('a parent of an odd number of children stands over the middle one, its branch to it straight', () => {
  const drawn = scene('tree', sample);
  assert.ok(Math.abs(centre(boxOf(drawn, 'tr-diagram'))[0] - centre(boxOf(drawn, 'tr-process'))[0]) < 0.5, 'Diagram over Process');
  const right = scene('tree', { ...sample, options: { dir: 'right' } });
  assert.ok(Math.abs(centre(boxOf(right, 'tr-diagram'))[1] - centre(boxOf(right, 'tr-process'))[1]) < 0.5, 'and level with it, to the right');
  const items = ['r', 'a', 'b', 'c', 'd', 'e'].map((id) => ({ id, title: `Item ${id}`, fields: id === 'r' ? {} : { parent: 'r' } }));
  const five = scene('tree', { items: items.map((one) => (one.id === 'a' ? { ...one, title: 'A much longer title' } : one)) });
  assert.ok(Math.abs(centre(boxOf(five, 'r'))[0] - centre(boxOf(five, 'c'))[0]) < 0.5, 'of five, over the third');
});

test('collapsed folds the subtree under an item into its stub, counted with its own `more`', () => {
  const items = sample.items.map((item) => (item.id === 'tr-structure' ? { ...item, fields: { ...item.fields, collapsed: true } } : item));
  const drawn = scene('tree', { ...sample, items });
  for (const id of ['tr-hierarchy', 'tr-org', 'tr-mind', 'tr-erd']) assert.equal(boxOf(drawn, id), undefined, `${id} is folded away`);
  assert.equal(stubOf(drawn, 'tr-structure')?.title, '+4 more');
});

test('down by default, each node under the one above; up, right and left grow their own way', () => {
  const ways = { down: ([ax, ay], [bx, by], a, b) => b.y >= a.y + a.h, up: (p, q, a, b) => b.y + b.h <= a.y, right: (p, q, a, b) => b.x >= a.x + a.w, left: (p, q, a, b) => b.x + b.w <= a.x };
  for (const [dir, beyond] of Object.entries(ways)) {
    const drawn = scene('tree', { ...sample, options: { dir } });
    for (const item of sample.items.filter(parentOf)) {
      const [a, b] = [boxOf(drawn, parentOf(item)), boxOf(drawn, item.id)];
      assert.ok(beyond(centre(a), centre(b), a, b), `${dir}: ${item.id} is beyond ${parentOf(item)}`);
    }
  }
  const [down, right] = [scene('tree', sample), scene('tree', { ...sample, options: { dir: 'right' } })];
  assert.ok(right.h > down.h && down.w > down.h * 1.5);
});

test('unlike the org chart, branches run straight and slanted; elbow runs square; no branch crosses a node', () => {
  for (const options of [{}, { dir: 'right' }, { dir: 'up' }, { dir: 'left' }, { line: 'elbow' }, { dir: 'right', line: 'elbow' }, { dir: 'up', line: 'elbow' }]) {
    const drawn = scene('tree', { ...sample, options });
    const all = lines(drawn);
    if (options.line === 'elbow') assert.ok(all.every(square), 'elbow branches run square');
    else assert.ok(all.every((line) => line.points.length === 2) && all.some((line) => !square(line)), 'branches run straight, some slanted');
    for (const line of all) {
      const runs = line.points.slice(1).map((p, k) => [line.points[k], p]);
      const points = runs.flatMap((run) => [0.1, 0.3, 0.5, 0.7, 0.9].map((t) => along(run, t)));
      for (const box of boxes(drawn)) assert.ok(!points.some((p) => inside(p, box)), `a branch crosses ${box.ref} (${JSON.stringify(options)})`);
    }
    for (const box of boxes(drawn)) assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.w <= drawn.w && box.y + box.h <= drawn.h, `${box.ref} is inside the scene`);
  }
});
