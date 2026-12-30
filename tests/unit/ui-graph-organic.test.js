// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { forestOf, normalizeGraph, treeRows } from '../../ui/graph/layout.js';
import { arrangeGraph } from '../../ui/graph/strategies.js';

const seed = [['root'], ['a', 'root'], ['b', 'root'], ['c', 'root'], ['d', 'root'], ['a1', 'a'], ['b1', 'b']];
function draw(rows, prior, placements, subjectId) {
  const nodes = rows.map(([id, , label]) => ({ id, label }));
  const links = rows.slice(1).map(([to, from]) => ({ from, to, kind: 'parent' }));
  const model = normalizeGraph(nodes, links);
  const forest = forestOf(model.nodes, model.edges);
  const state = { ...model, layout: 'organic', organicEditing: true, placements, subjectId };
  return arrangeGraph(forest, state, treeRows(forest), prior?.cache);
}

test('organic measurements belong to a branch, not a depth; branches keep their side and color on expansion', () => {
  const original = draw(seed);
  const wider = draw(seed.map(row => row[0] === 'a' ? [...row, 'A noticeably longer title here'] : row), original);
  assert.ok(wider.positions.get('a').height > original.positions.get('a').height);
  assert.notEqual(wider.positions.get('a1').x, original.positions.get('a1').x);
  assert.equal(wider.positions.get('b1').x, original.positions.get('b1').x);
  const expanded = draw([...seed, ...Array.from({ length: 24 }, (_, i) => ['new-' + i, 'a'])], wider);
  for (const [id, box] of original.positions) {
    assert.equal(expanded.positions.get(id).sign, box.sign);
    assert.equal(expanded.positions.get(id).branch, box.branch);
  }
  const { x, width } = expanded.positions.get('root');
  const main = expanded.positions.get('a');
  const childGap = expanded.positions.get('a1').x - main.x - main.width;
  assert.ok(main.x - x - width >= 88 && main.x - x - width <= 112);
  assert.ok(childGap >= 72 && childGap <= 112);
  assert.ok(expanded.positions.get('new-11').x > expanded.positions.get('a1').x, 'large forks fan outward');
  const boxes = [...expanded.positions.values()];
  for (const a of boxes) for (const b of boxes) {
    if (a === b || a.x >= b.x + b.width || b.x >= a.x + a.width) continue;
    assert.ok(a.y >= b.y + b.height + 12 || b.y >= a.y + a.height + 12);
  }
});

test('a shallow neighbor fits beside the open end of a deep branch without entering its contour', () => {
  const leaves = Array.from({ length: 9 }, (_, i) => ['leaf ' + i, 'wide']);
  const group = [['hub'], ['wide', 'hub', 'A generous heading'], ['near', 'hub'], ...leaves];
  const wider = draw(group, null, null, 'hub');
  const box = id => wider.positions.get(id);
  const gap = box('near').y - box('wide').y - box('wide').height;
  assert.equal(box('near').sign, box('wide').sign);
  assert.ok(gap >= 20 && gap <= 32, 'the contour reuses the space under the first topic');
  assert.ok(box('near').x + box('near').width < box('leaf 7').x);
});

test('placements move a primary branch, reserve its space, stop at fixed topics, and release without mutating natural boxes', () => {
  const first = draw(seed);
  const a = first.positions.get('a'), b = first.positions.get('b');
  const next = draw(seed, first, { a: { x: b.x, y: b.y }, b1: { x: 841, y: -43 }, c: { x: NaN, y: 12 } });
  assert.equal(next.cache, first.cache);
  assert.equal(next.positions.get('a1').y, first.positions.get('a1').y + b.y - a.y);
  assert.ok(next.positions.get('b').y >= b.y + a.height + 12);
  assert.equal(next.positions.get('b1').y, -43);
  assert.equal(next.positions.get('c'), first.positions.get('c'));
  assert.deepEqual(draw(seed, next).positions, first.positions);
});

test('organic placement and inheritance are iterative even in a ten-thousand-level branch', () => {
  const chain = Array.from({ length: 10000 }, (_, i) => [String(i), String(i - 1)]);
  const result = draw(chain, null, { 1: { x: 300, y: -44 } });
  const middle = box => box.y + box.height / 2;
  assert.equal(result.positions.get('9999').branch, 0);
  assert.equal(middle(result.positions.get('9999')), middle(result.positions.get('1')));
});
