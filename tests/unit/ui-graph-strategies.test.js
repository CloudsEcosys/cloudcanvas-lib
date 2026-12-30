// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutGraph } from '../../ui/index.js';
import { arrangeGraph } from '../../ui/graph/strategies.js';
import { forestOf, treeRows } from '../../ui/graph/layout.js';

const nodes = Array.from({ length: 101 }, (_, i) => ({ id: String(i), width: 98 + i % 19 * 8, height: 45 + i % 61 }));
const edges = nodes.slice(1).map(({ id }, i) => ({ from: String(Math.floor(i / 4)), to: id, kind: 'parent' }));
const touches = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

test('variable boxes do not touch; every strategy is deterministic; the tree transposes', () => {
  for (const layout of ['organic', 'radial', 'tree', 'network']) {
    const positions = layoutGraph(nodes, edges, { layout });
    assert.deepEqual(positions, layoutGraph(nodes, edges, { layout }));
    assert.equal(positions.size, nodes.length);
    const boxes = [...positions.values()];
    for (const box of boxes) assert.ok(!boxes.some(other => other !== box && touches(other, box)), layout);
    assert.equal(positions.get('1').branch, positions.get('5').branch);
    if (layout === 'organic' || layout === 'radial') {
      for (const id of ['1', '5', '8']) assert.ok(positions.get(id).x > 0);
      for (const id of ['4', '17', '20']) assert.ok(positions.get(id).x < 0);
    }
  }
  const down = layoutGraph(nodes, edges, { layout: 'tree', orientation: 'vertical' });
  assert.equal(down.get('1').y, down.get('4').y);
  assert.ok(down.get('5').y > down.get('4').y);
});

test('moving one node reuses natural geometry; invalid or inherited placements do not count', () => {
  const forest = forestOf(nodes, edges), rows = treeRows(forest);
  const state = { layout: 'organic', nodes, edges };
  const first = arrangeGraph(forest, state, rows);
  const placements = { __proto__: { 3: { x: 2, y: 8 } }, 1: { x: -41, y: 32 }, 2: { x: NaN, y: 3 } };
  const next = arrangeGraph(forest, { ...state, placements }, rows, first.cache);
  assert.equal(next.positions.get('1').x, -41);
  assert.notEqual(first.positions.get('1').x, -41);
  for (const id of ['2', '3']) assert.equal(next.positions.get(id), first.positions.get(id));
  assert.deepEqual(layoutGraph([], [], { layout: 'organic' }), new Map());
});

test('subject placement is a reversible projection, not a reversal of parentage', () => {
  const nodes = ['before', 'other', 'here', 'after', 'linked', 'waits', 'isolated', 'leaf'].map(id => ({ id }));
  const edges = [
    { from: 'before', to: 'here', kind: 'parent' }, { from: 'other', to: 'here', kind: 'parent' },
    { from: 'here', to: 'after', kind: 'parent' }, { from: 'here', to: 'linked', kind: 'related' },
    { from: 'here', to: 'waits', kind: 'depends-on' }, { from: 'isolated', to: 'leaf', kind: 'parent' }
  ];
  const forest = forestOf(nodes, edges), rows = treeRows(forest);
  const state = { layout: 'organic', organicEditing: true, nodes, edges, subjectId: 'here' };
  const first = arrangeGraph(forest, state, rows);
  const box = id => first.positions.get(id);
  assert.equal(first.cache.centre, 'here');
  assert.equal(first.center, null);
  assert.equal(first.positions.size, nodes.length);
  assert.ok(box('before').x < 0 && box('other').x < 0 && box('after').x > 0);
  assert.ok(box('linked').y < box('before').y && box('waits').y > box('after').y);
  assert.equal(forest.parent.get('here'), 'before');
  assert.equal(first.cache.inward.has('isolated'), false);
  assert.equal(arrangeGraph(forest, { ...state, selectedId: 'linked' }, rows, first.cache).cache, first.cache);
  const lost = arrangeGraph(forest, { ...state, subjectId: 'gone' }, rows, first.cache);
  assert.ok(lost.center, 'the hub is neutral again after a removed subject');
  assert.deepEqual(arrangeGraph(forest, state, rows, lost.cache).positions, first.positions);
});

test('lateral neighbors balance on entry and when the last directional edge disappears', () => {
  const nodes = ['hub', 'a', 'b', 'c'].map(id => ({ id }));
  const links = nodes.slice(1).map(({ id }) => ({ from: id, to: 'hub', kind: 'related' }));
  function draw(edges, prior) {
    const forest = forestOf(nodes, edges);
    const state = { layout: 'organic', organicEditing: true, nodes, edges, subjectId: 'hub' };
    return arrangeGraph(forest, state, treeRows(forest), prior?.cache);
  }
  const signs = graph => links.map(({ from }) => graph.positions.get(from).sign);
  const mixed = draw([{ ...links[0], kind: 'parent' }, ...links.slice(1)]);
  assert.deepEqual(signs(mixed), [-1, -1, -1]);
  const free = draw(links, mixed);
  assert.deepEqual(signs(free), [1, 1, -1]);
  assert.deepEqual(signs(free), signs(draw(links)));
  assert.deepEqual(signs(draw([...links].reverse(), free)), signs(free));
});
