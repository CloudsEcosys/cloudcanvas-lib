// The mind map kind: a central topic, main branches split to both sides, each branch's colour carried to its tips;
// in the radiant style words on tapering branches, markers before words; cross-links round the edge or over the centre.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';
import { TYPE, textWidth } from '../../diagrams/scene.js';
import { MIND_MARKERS, MIND_SIZES } from '../../diagrams/kinds/mindmap-branch.js';

const kind = KINDS.find((each) => each.name === 'mindmap');
const sample = kind.sample;
const boxed = { ...sample, options: { style: 'boxes' } };
const boxes = (drawn) => drawn.shapes.filter((s) => s.t === 'box');
const lines = (drawn) => drawn.shapes.filter((s) => s.t === 'line');
const polys = (drawn) => drawn.shapes.filter((s) => s.t === 'poly');
const boxOf = (drawn, id) => boxes(drawn).find((s) => s.ref === id);
const branchOf = (drawn, id) => polys(drawn).find((s) => s.ref === id);
const wordOf = (drawn, title) => drawn.shapes.find((s) => s.t === 'text' && s.text === title);
const overlap = (a, b) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
const parentOf = (item) => item.fields?.parent;
const mains = sample.items.filter((item) => parentOf(item) === 'mm-library');
const into = (drawn, box) => lines(drawn).find((line) => {
  const [x, y] = line.points.at(-1);
  return Math.abs(y - (box.y + box.h / 2)) < 0.2 && (Math.abs(x - box.x) < 0.2 || Math.abs(x - (box.x + box.w)) < 0.2);
});
/** A branch outline's width where it leaves and where it ends: its two sides run out and back. */
const widths = (poly) => {
  const n = poly.points.length / 2;
  const across = (k) => Math.hypot(poly.points[k][0] - poly.points[2 * n - 1 - k][0], poly.points[k][1] - poly.points[2 * n - 1 - k][1]);
  return [across(0), across(n - 1)];
};

/** A deeper map, from links: a branch with ideas under ideas. */
const deep = {
  items: ['c', 'a', 'a1', 'a2', 'a21', 'a22', 'b', 'b1', 'd', 'd1', 'd2', 'e'].map((id) => ({ id, title: `Idea ${id}` })),
  links: [['c', 'a'], ['a', 'a1'], ['a', 'a2'], ['a2', 'a21'], ['a2', 'a22'], ['c', 'b'], ['b', 'b1'], ['c', 'd'], ['d', 'd1'], ['d', 'd2'], ['c', 'e']].map(([from, to]) => ({ from, to }))
};

test('the kind declares its standard, fields, link fields and choices', () => {
  assert.match(kind.standard, /Buzan/);
  assert.deepEqual(Object.keys(kind.fields), ['parent', 'marker']);
  assert.deepEqual(kind.choices.marker, Object.keys(MIND_MARKERS));
  assert.deepEqual(kind.choices.rel, ['branch', 'cross']);
  assert.deepEqual(kind.options, { style: 'radiant' });
});

test('radiant: each idea is a tapering branch in its main branch\'s colour, thick at the centre, its words printed on it', () => {
  const drawn = scene('mindmap', sample);
  const centre = boxOf(drawn, 'mm-library');
  assert.deepEqual([centre.shape, centre.tone], ['ellipse', 'ink']);
  assert.equal(boxes(drawn).length, 1, 'only the centre is a box');
  for (const [k, item] of mains.entries()) {
    const poly = branchOf(drawn, item.id);
    assert.equal(poly.tone, k, `${item.id} has the colour of its place`);
    const [start, end] = widths(poly);
    assert.ok(start > 10 && end < 5, `${item.id} tapers from ${start} to ${end}`);
  }
  for (const item of sample.items.filter((each) => parentOf(each) && parentOf(each) !== 'mm-library')) {
    assert.equal(branchOf(drawn, item.id).tone, branchOf(drawn, parentOf(item)).tone, item.id);
    assert.ok(widths(branchOf(drawn, item.id))[0] < widths(branchOf(drawn, parentOf(item)))[0], `${item.id} is thinner than its parent's branch`);
  }
  for (const item of sample.items.filter(parentOf)) {
    const [word, poly] = [wordOf(drawn, item.title), branchOf(drawn, item.id)];
    const n = poly.points.length / 2;
    const [ex, ey] = poly.points[n - 1];
    assert.ok(word && word.y < ey && Math.abs(word.y - ey) < 40, `"${item.title}" stands on its branch`);
    assert.ok(Math.abs(word.x - ex) < 200, `"${item.title}" is printed along its branch's end`);
    assert.equal(word.size, parentOf(item) === 'mm-library' ? MIND_SIZES.main : MIND_SIZES.idea, `"${item.title}" is legible far out`);
    assert.ok(word.size >= TYPE.title, `"${item.title}" at title size or more`);
  }
});

test('radiant: each main branch starts under the centre\'s rim, so no cut end shows', () => {
  const drawn = scene('mindmap', sample);
  const c = boxOf(drawn, 'mm-library');
  const inEllipse = ([x, y]) => ((x - c.x - c.w / 2) / (c.w / 2)) ** 2 + ((y - c.y - c.h / 2) / (c.h / 2)) ** 2 < 1;
  for (const item of mains) {
    const poly = branchOf(drawn, item.id);
    const n = poly.points.length / 2;
    assert.ok(inEllipse(poly.points[0]) && inEllipse(poly.points[2 * n - 1]), `${item.id} starts under the rim`);
    assert.ok(drawn.shapes.indexOf(poly) < drawn.shapes.indexOf(c), `${item.id} is drawn under the centre`);
  }
});

test('the main branches split to both sides of the centre, the first to the right, so both sides stand about as tall', () => {
  const drawn = scene('mindmap', sample);
  const centre = boxOf(drawn, 'mm-library');
  const sides = mains.map((item) => (wordOf(drawn, item.title).x > centre.x + centre.w / 2 ? 'right' : 'left'));
  assert.ok(sides.includes('right') && sides.includes('left'), `both sides: ${sides}`);
  assert.ok(sides.slice(sides.indexOf('left')).every((side) => side === 'left'), `the first branches go right, the rest left: ${sides}`);
});

test('a marker is drawn before an idea\'s words, to their left on both sides of the map, a mark on a dot of its tone', () => {
  const drawn = scene('mindmap', sample);
  const centre = boxOf(drawn, 'mm-library');
  const sides = new Set();
  for (const item of sample.items.filter((each) => each.fields?.marker)) {
    const marker = MIND_MARKERS[item.fields.marker];
    const word = wordOf(drawn, item.title);
    const dot = drawn.shapes.find((s) => s.t === 'dot' && s.tone === marker.tone && Math.abs(s.y - word.y) < 20 && Math.abs(s.x - word.x) < 120);
    assert.ok(dot, `${item.id} has its ${item.fields.marker} dot`);
    assert.ok(dot.x + dot.r <= word.x - textWidth(word.text, word.size) / 2, `${item.id}'s marker stands before its words`);
    assert.ok(drawn.shapes.some((s) => s.t === 'text' && s.text === marker.mark && s.x === dot.x && s.size >= TYPE.text), `${item.id} has its mark`);
    sides.add(word.x > centre.x + centre.w / 2 ? 'right' : 'left');
  }
  assert.equal(sides.size, 2, 'markers on both sides');
  const boxed = scene('mindmap', { ...sample, options: { style: 'boxes' } });
  const plans = boxOf(boxed, 'mm-plans');
  assert.ok(boxed.shapes.some((s) => s.t === 'dot' && s.x === plans.x && s.y === plans.y), 'in boxes, on the box\'s top left corner');
});

test('cross-links are dashed arrows with their words: on one side round its edge, across the two sides over the centre', () => {
  const drawn = scene('mindmap', sample);
  const cross = lines(drawn).filter((line) => line.dash === 'dashed');
  assert.equal(cross.length, sample.links.length);
  const ideas = drawn.shapes.filter((s) => s.t === 'text' || s.t === 'box');
  const [left, right] = [Math.min(...ideas.map((s) => s.x - (s.w ?? 0))), Math.max(...ideas.map((s) => s.x + (s.w ?? 0)))];
  for (const [k, line] of cross.entries()) {
    assert.deepEqual(line.ends, ['none', 'arrow']);
    assert.equal(line.label, sample.links[k].label);
  }
  const [side, across] = cross;
  assert.ok(side.points.some(([x]) => x > right), '"by role" runs out past its side\'s edge');
  const centre = boxOf(drawn, 'mm-library');
  assert.ok(across.points.every(([x]) => x >= left && x <= right), '"steps in time" stays inside the map');
  assert.ok(across.points.some(([x, y]) => y < centre.y && Math.abs(x - centre.x - centre.w / 2) < 10), '"steps in time" arches over the centre');
  const words = drawn.shapes.filter((s) => s.t === 'text' && s.size >= TYPE.title && !['PERT chart', 'Workflow', 'Diagram library'].includes(s.text));
  const rect = (s) => ({ x: s.x - textWidth(s.text, s.size) / 2, y: s.y - s.size, w: textWidth(s.text, s.size), h: s.size * 1.2 });
  for (const word of words) assert.ok(!across.points.some(([x, y]) => x > rect(word).x && x < rect(word).x + rect(word).w && y > rect(word).y && y < rect(word).y + rect(word).h), `it runs through "${word.text}"`);
  const fromLinks = scene('mindmap', { ...deep, links: [...deep.links, { from: 'b1', to: 'a21', label: 'feeds' }] });
  assert.equal(lines(fromLinks).filter((line) => line.dash === 'dashed').length, 1, 'a link that is not a branch is a cross-link');
  assert.equal(polys(fromLinks).length, deep.items.length - 1, 'and draws no branch');
});

test('boxes: the centre is the biggest node and each main branch\'s tone is carried down to its ideas and the curves into them', () => {
  const drawn = scene('mindmap', boxed);
  const root = boxOf(drawn, 'mm-library');
  for (const box of boxes(drawn).filter((s) => s !== root)) assert.ok(box.w * box.h < root.w * root.h, `${box.ref} is smaller than the centre`);
  assert.deepEqual(mains.map((item) => boxOf(drawn, item.id).tone), mains.map((_, k) => k));
  for (const item of sample.items.filter((each) => parentOf(each) && parentOf(each) !== 'mm-library')) {
    const box = boxOf(drawn, item.id);
    assert.equal(box.tone, boxOf(drawn, parentOf(item)).tone, item.id);
    assert.ok(['pill', 'round'].includes(box.shape) && box.h < boxOf(drawn, parentOf(item)).h, `${item.id} is a smaller node`);
  }
  for (const item of sample.items.filter(parentOf)) {
    const line = into(drawn, boxOf(drawn, item.id));
    assert.ok(line, `a branch into ${item.id}`);
    assert.equal(line.curve, true, item.id);
    assert.equal(line.tone, boxOf(drawn, item.id).tone, item.id);
  }
});

test('from links, deeper ideas stand further out on their branch\'s side, and no two nodes overlap', () => {
  const drawn = scene('mindmap', { ...deep, options: { style: 'boxes' } });
  assert.equal(boxes(drawn).length, deep.items.length);
  for (const { from, to } of deep.links.filter((link) => link.from !== 'c')) {
    const [up, down, root] = [boxOf(drawn, from), boxOf(drawn, to), boxOf(drawn, 'c')];
    if (up.x > root.x) assert.ok(down.x >= up.x + up.w, `${to} is right of ${from}`);
    else assert.ok(down.x + down.w <= up.x, `${to} is left of ${from}`);
    assert.equal(down.tone, up.tone, to);
  }
  const all = boxes(drawn);
  for (const [k, a] of all.entries()) for (const b of all.slice(k + 1)) assert.ok(!overlap(a, b), `${a.ref} and ${b.ref} overlap`);
});

test('a lone topic is drawn as the centre alone, in either style', () => {
  for (const style of ['radiant', 'boxes']) {
    const drawn = scene('mindmap', { items: [{ id: 'solo', title: 'Solo' }], options: { style } });
    assert.deepEqual(boxes(drawn).map((s) => [s.ref, s.shape]), [['solo', 'ellipse']]);
    assert.equal(lines(drawn).length + polys(drawn).length, 0);
  }
});
