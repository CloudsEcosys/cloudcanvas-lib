// The org chart kind: solid and dotted reporting, staff to the side, vacant and shared positions, departments framed, the key, both ways.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';
import { TYPE } from '../../diagrams/scene.js';
import { orgCrosses, orgRuns } from '../../diagrams/kinds/org-lines.js';

const kind = KINDS.find((each) => each.name === 'org');
const sample = kind.sample;
const lines = (drawn) => drawn.shapes.filter((s) => s.t === 'line');
const texts = (drawn) => drawn.shapes.filter((s) => s.t === 'text');
const shapeOf = (drawn, id) => drawn.shapes.find((s) => s.ref === id && (s.t === 'box' || s.t === 'area'));
const frames = (drawn) => drawn.shapes.filter((s) => s.t === 'area' && !s.ref && s.r === 10);
const overlap = (a, b) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
const holds = (outer, inner) => inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.w <= outer.x + outer.w && inner.y + inner.h <= outer.y + outer.h;
const samples = (points) => points.slice(1).flatMap(([x1, y1], k) => [0.1, 0.3, 0.5, 0.7, 0.9].map((t) => [points[k][0] + (x1 - points[k][0]) * t, points[k][1] + (y1 - points[k][1]) * t]));
const through = (line, box) => samples(line.points).some(([x, y]) => x > box.x + 2 && x < box.x + box.w - 2 && y > box.y + 2 && y < box.y + box.h - 2);
const square = (line) => line.points.slice(1).every(([x, y], k) => Math.abs(x - line.points[k][0]) < 0.01 || Math.abs(y - line.points[k][1]) < 0.01);
const middle = (box) => [box.x + box.w / 2, box.y + box.h / 2];
const positions = (drawn) => sample.items.map((item) => shapeOf(drawn, item.id));
const onEdge = ([x, y], box) => (Math.abs(y - box.y) < 0.01 || Math.abs(y - box.y - box.h) < 0.01 || Math.abs(x - box.x) < 0.01 || Math.abs(x - box.x - box.w) < 0.01);
const dottedIn = (drawn) => {
  const boxes = drawn.shapes.filter((s) => s.t === 'box');
  return lines(drawn).filter((line) => line.dash === 'dotted' && [line.points[0], line.points.at(-1)].every((p) => boxes.some((box) => onEdge(p, box))));
};

test('the kind declares its standard, fields, link fields and choices', () => {
  assert.match(kind.standard, /dotted/);
  for (const field of ['parent', 'role', 'headcount', 'dept', 'post', 'status', 'shares', 'dotted']) assert.ok(kind.fields[field], field);
  assert.ok(kind.linkFields.line);
  assert.deepEqual(kind.choices, { post: ['line', 'staff'], status: ['filled', 'vacant'], line: ['solid', 'dotted'] });
  assert.deepEqual(kind.options, { dir: 'down', legend: true });
  const cast = ['cast-founder', 'cast-chief', 'cast-gov-a', 'cast-gov-b', 'cast-coord-a', 'cast-coord-b', 'cast-coord-c', 'cast-op-a', 'cast-op-b', 'cast-op-c'];
  assert.deepEqual(sample.items.filter((item) => item.id.startsWith('cast-')).map((item) => item.id), cast, 'the shared cast cards are all there');
});

test('every position is drawn once, standing for its card; no two overlap; solid lines run at right angles and through no box', () => {
  const drawn = scene('org', sample);
  const all = positions(drawn);
  assert.ok(all.every(Boolean), 'every item is drawn');
  for (const [k, a] of all.entries()) for (const b of all.slice(k + 1)) assert.ok(!overlap(a, b), `${a.ref} and ${b.ref} overlap`);
  for (const line of lines(drawn).filter((one) => !one.dash)) {
    assert.ok(square(line), 'solid lines run square');
    for (const box of all) assert.ok(!through(line, box), `a solid line runs through ${box.ref}`);
  }
  for (const item of sample.items.filter((each) => each.fields?.parent && each.fields?.post !== 'staff')) {
    assert.ok(shapeOf(drawn, item.id).y > shapeOf(drawn, item.fields.parent).y, `${item.id} stands below ${item.fields.parent}`);
  }
});

test('a staff position stands to the side of its manager\'s line, above the reports, on a short level line from it', () => {
  const drawn = scene('org', sample);
  const [chief, desk, gov] = ['cast-chief', 'org-desk', 'cast-gov-a'].map((id) => shapeOf(drawn, id));
  const trunk = middle(chief)[0];
  assert.ok(desk.x > trunk || desk.x + desk.w < trunk, 'clear of the trunk');
  assert.ok(desk.y > chief.y + chief.h && desk.y + desk.h < gov.y, 'between the manager and the reports');
  const tie = lines(drawn).find((line) => line.points.length === 2 && line.points.every(([, y]) => Math.abs(y - middle(desk)[1]) < 0.01));
  assert.ok(tie && tie.points.some(([x]) => Math.abs(x - trunk) < 0.01) && tie.points.some(([x]) => Math.abs(x - desk.x) < 0.01), 'a level line from the trunk to its side');
});

test('a vacant position is a dashed box standing for its card, "vacant" over its name, and the key says what a dashed box is', () => {
  const drawn = scene('org', sample);
  const box = shapeOf(drawn, 'org-op-docs');
  assert.deepEqual([box.t, box.dash, box.over, box.title], ['box', 'dashed', 'vacant', 'Engineer: docs']);
  assert.ok(texts(drawn).some((s) => s.text === 'vacant post'), 'the key names it');
});

test('a shared position stands its holders side by side between a bar over and a bar under them; no line runs between them', () => {
  const drawn = scene('org', sample);
  const [lib, graphics, coord, chief] = ['cast-gov-b', 'org-gov-c', 'cast-coord-c', 'cast-chief'].map((id) => shapeOf(drawn, id));
  assert.ok(Math.abs(middle(lib)[1] - middle(graphics)[1]) < 1 && graphics.x > lib.x + lib.w, 'side by side');
  const bars = lines(drawn).filter((line) => line.width === 3 && Math.abs(line.points[0][0] - middle(lib)[0]) < 0.01 && Math.abs(line.points[1][0] - middle(graphics)[0]) < 0.01);
  const [over, under] = [bars.find((bar) => bar.points[0][1] < lib.y && bar.points[0][1] < graphics.y), bars.find((bar) => bar.points[0][1] > lib.y + lib.h && bar.points[0][1] > graphics.y + graphics.h)];
  assert.ok(over && under, 'a bar over both and a bar under both');
  const fromAbove = lines(drawn).find((line) => line.points.at(-1)[1] === over.points[0][1] && line.points.some(([, y]) => y < over.points[0][1] - 1));
  assert.ok(fromAbove && fromAbove.points[0][1] > chief.y + chief.h, 'the line from Chief\'s side ends on the bar over them');
  const down = lines(drawn).find((line) => line.points[0][1] === under.points[0][1] && line.points.at(-1)[1] > under.points[0][1]);
  const into = lines(drawn).find((line) => Math.abs(line.points.at(-1)[1] - coord.y) < 0.01 && Math.abs(line.points.at(-1)[0] - middle(coord)[0]) < 0.01);
  assert.ok(down && into && down.points[0][0] === into.points.at(-1)[0], 'the line to their report leaves the bar under them');
  const gap = { x: lib.x + lib.w + 1, y: Math.max(lib.y, graphics.y), w: graphics.x - lib.x - lib.w - 2, h: Math.min(lib.h, graphics.h) };
  assert.ok(!lines(drawn).some((line) => through(line, gap)), 'nothing runs between them');
});

test('a dotted line runs from a report to the one it also reports to, clear of every box, crossing no solid line, its words at that end', () => {
  const drawn = scene('org', sample);
  const dotted = dottedIn(drawn);
  assert.equal(dotted.length, 1);
  assert.ok(lines(drawn).filter((line) => line.dash === 'dotted').length === 2 && texts(drawn).some((s) => s.text === 'also reports to (dotted line)'), 'and the key shows one');
  const [from, to] = [shapeOf(drawn, 'cast-op-b'), shapeOf(drawn, 'cast-coord-c')];
  assert.ok(onEdge(dotted[0].points[0], from) && onEdge(dotted[0].points.at(-1), to), 'it meets both boxes');
  for (const box of positions(drawn)) assert.ok(!through(dotted[0], { x: box.x - 8, y: box.y - 8, w: box.w + 16, h: box.h + 16 }) || [from, to].includes(box), `it runs by ${box.ref}`);
  const solids = lines(drawn).filter((line) => !line.dash).flatMap((line) => orgRuns(line.points));
  assert.ok(!orgRuns(dotted[0].points).some((run) => solids.some((other) => orgCrosses(run, other))), 'it crosses no solid line');
  const plate = drawn.shapes.find((s) => s.t === 'plate' && s.text === 'shader tests');
  const rect = { x: plate.x - 50, y: plate.y - 11, w: 100, h: 22 };
  for (const box of positions(drawn)) assert.ok(!overlap(rect, box), `its words sit on ${box.ref}`);
  const far = (box) => Math.hypot(plate.x - middle(box)[0], plate.y - middle(box)[1]);
  assert.ok(far(to) < far(from), 'its words stand at the end it runs to');
  const own = scene('org', { items: [{ id: 'a', title: 'A' }, { id: 'b', title: 'B', fields: { parent: 'a' } }, { id: 'c', title: 'C', fields: { parent: 'a' } }, { id: 'd', title: 'D', fields: { parent: 'b', dotted: 'c' } }] });
  assert.equal(dottedIn(own).length, 1, 'an item\'s own `dotted` draws one too');
});

test('a department frames its head and everything under it, named in its foot; a name and headcount under each name', () => {
  const drawn = scene('org', sample);
  const [demo, library] = frames(drawn);
  for (const id of ['cast-gov-a', 'cast-coord-a', 'cast-coord-b', 'cast-op-a', 'cast-op-b', 'org-op-docs']) assert.ok(holds(demo, shapeOf(drawn, id)), `Demo holds ${id}`);
  for (const id of ['cast-gov-b', 'org-gov-c', 'cast-coord-c', 'cast-op-c']) assert.ok(holds(library, shapeOf(drawn, id)), `Library holds ${id}`);
  assert.ok(!overlap(demo, library), 'departments side by side do not overlap');
  const name = texts(drawn).find((s) => s.text === 'Demo');
  assert.ok(name && name.y > demo.y + demo.h - 20 && name.size === TYPE.title, 'its name in its foot, at title size');
  assert.equal(shapeOf(drawn, 'cast-gov-a').sub, 'the gates\n5 people in all');
  assert.equal(shapeOf(drawn, 'cast-gov-b').sub, 'the gates\n4 people in all');
});

test('the key names every line, box colour and mark the chart uses, and only those', () => {
  const words = (drawn) => texts(drawn).filter((s) => s.size === TYPE.text).map((s) => s.text);
  const all = ['reports to', 'also reports to (dotted line)', 'staff post, beside its manager\'s line', 'the top post', 'has reports', 'no reports', 'vacant post', 'shared post (co-heads, a job share)', 'department, named in its foot'];
  assert.deepEqual(words(scene('org', sample)), all);
  const plain = scene('org', { items: [{ id: 'a', title: 'A' }, { id: 'b', title: 'B', fields: { parent: 'a' } }] });
  assert.deepEqual(words(plain), ['reports to', 'the top post', 'no reports']);
});

test('dir \'right\' lays the chart out left to right, staff above or below the line', () => {
  const drawn = scene('org', { ...sample, options: { dir: 'right' } });
  for (const item of sample.items.filter((each) => each.fields?.parent && each.fields?.post !== 'staff')) {
    assert.ok(shapeOf(drawn, item.id).x >= shapeOf(drawn, item.fields.parent).x + shapeOf(drawn, item.fields.parent).w, `${item.id} is right of ${item.fields.parent}`);
  }
  const [chief, desk] = [shapeOf(drawn, 'cast-chief'), shapeOf(drawn, 'org-desk')];
  assert.ok(desk.x > chief.x + chief.w && (desk.y > middle(chief)[1] || desk.y + desk.h < middle(chief)[1]), 'staff stands off the line, past its manager');
  const all = positions(drawn);
  for (const [k, a] of all.entries()) for (const b of all.slice(k + 1)) assert.ok(!overlap(a, b), `${a.ref} and ${b.ref} overlap`);
});

test('from links: solid links make the chart, a dotted link only a dotted line; a loop is still drawn; the key can be left off', () => {
  const items = ['a', 'b', 'c'].map((id) => ({ id, title: id.toUpperCase() }));
  const drawn = scene('org', { items, links: [{ from: 'a', to: 'b' }, { from: 'a', to: 'c' }, { from: 'b', to: 'c', label: 'review', fields: { line: 'dotted' } }], options: { legend: false } });
  assert.ok(shapeOf(drawn, 'c').y > shapeOf(drawn, 'b').y + shapeOf(drawn, 'b').h - 60 && Math.abs(shapeOf(drawn, 'c').y - shapeOf(drawn, 'b').y) < 1, 'b and c both report to a');
  assert.equal(dottedIn(drawn).length, 1);
  assert.ok(!texts(drawn).some((s) => s.text === 'reports to'), 'no key');
  const loop = scene('org', { items: [{ id: 'x', title: 'X', fields: { parent: 'y' } }, { id: 'y', title: 'Y', fields: { parent: 'x' } }] });
  assert.ok(shapeOf(loop, 'x') && shapeOf(loop, 'y'), 'both of a loop are drawn');
});
