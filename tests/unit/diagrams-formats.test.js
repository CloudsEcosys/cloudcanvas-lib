// The formats are pure: given items and options they say where everything goes, and a drop can be read back from the marks.
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FORMATS,
  board,
  chain,
  columns,
  dropOf,
  free,
  grid,
  groups,
  spiral,
  stack,
  tree,
  wall
} from '../../diagrams/formats.js';

const item = (id, fields = {}, h = 60) => ({ id, w: 260, h, fields });

test('a board has a column for each value, named ones first, and a card with none stands in the first', () => {
  const items = [item('a', { stage: 'trying' }), item('b', {}), item('c', { stage: 'new' }), item('d', { stage: 'trying' })];
  const { moves, marks } = board(items, { by: 'stage', columns: ['rough', 'trying'] });
  assert.deepEqual(marks.map((mark) => mark.key), ['rough', 'trying', 'new']);
  assert.deepEqual(Object.fromEntries(moves.map((move) => [move.id, [move.x, move.y]])), { b: [0, 56], a: [320, 56], d: [320, 130], c: [640, 56] });
});

test('a drop on a board says which column the card is now in', () => {
  const { marks } = board([item('a', { stage: 'rough' })], { by: 'stage', columns: ['rough', 'trying', 'refined'] });
  assert.deepEqual(dropOf(marks, FORMATS.board.fields({ by: 'stage' }), { x: 610, y: 300 }), { stage: 'trying' }, 'the middle of the card is nearer the second column');
  assert.deepEqual(dropOf(marks, FORMATS.board.fields({ by: 'stage' }), { x: 700, y: 300 }), { stage: 'refined' });
  assert.equal(dropOf([], FORMATS.board.fields({ by: 'stage' }), { x: 0, y: 0 }), null);
});

test('a grid puts each item in the cell of its two values, and a full cell makes its row taller', () => {
  const items = [item('a', { level: 'one', axis: 'open' }), item('b', { level: 'one', axis: 'open' }), item('c', { level: 'two', axis: 'safe' })];
  const { moves, marks } = grid(items, { across: 'level', down: 'axis', cell: { w: 300, h: 100 } });
  const at = Object.fromEntries(moves.map((move) => [move.id, [move.x, move.y]]));
  assert.deepEqual([at.a[0], at.b[0], at.c[0]], [246, 246, 546]);
  assert.ok(at.b[1] > at.a[1] && at.c[1] > at.b[1], 'the second row starts under the first, which grew');
  assert.deepEqual(marks.map((mark) => `${mark.axis}:${mark.key}`), ['across:one', 'across:two', 'down:open', 'down:safe']);
  assert.deepEqual(dropOf(marks, FORMATS.grid.fields({ across: 'level', down: 'axis' }), { x: 560, y: 60 }), { level: 'two', axis: 'open' });
  assert.deepEqual(dropOf(marks, FORMATS.grid.fields({ across: 'level', down: 'axis' }), { x: 300, y: 900 }), { level: 'one', axis: 'safe' }, 'below the last row starts is the last row');
});

test('a chain runs left to right by what leads to what, and a loop does not hang it', () => {
  const items = [item('ship', { next: 'family, company' }), item('build', { next: 'ship' }), item('family'), item('company', { next: 'ship' })];
  const { moves } = chain(items);
  const x = Object.fromEntries(moves.map((move) => [move.id, move.x]));
  assert.ok(x.build < x.ship && x.ship < x.family, 'what leads comes first');
  assert.equal(moves.length, 4);
});

test('stack, wall, columns, groups, tree, spiral and free compute deterministic spatial layouts', () => {
  const items = [
    item('a', { rank: '2', group: 'alpha', parent: '' }, 60),
    item('b', { rank: '1', group: 'beta', parent: 'a' }, 80),
    item('c', { rank: '3', group: 'alpha', parent: 'a' }, 60)
  ];
  assert.deepEqual(stack(items, { order: 'rank' }).moves.map((m) => m.id), ['b', 'a', 'c']);
  assert.ok(wall(items, { width: 550, gap: 16 }).moves[2].y > 0, 'wall wraps past width');
  assert.equal(columns(items, { count: 2 }).moves[2].x, 0, 'third item lands in the shorter column');

  const grouped = groups(items, { by: 'group', groups: ['alpha', 'beta'] });
  assert.deepEqual(grouped.marks.map((m) => m.key), ['alpha', 'beta']);
  assert.deepEqual(dropOf(grouped.marks, FORMATS.groups.fields({ by: 'group' }), { x: 100, y: 500 }), { group: 'beta' });

  const hier = tree(items);
  const byId = Object.fromEntries(hier.moves.map((m) => [m.id, m]));
  assert.ok(byId.a.y === 0 && byId.b.y > 0 && byId.c.y === byId.b.y);

  assert.deepEqual(spiral([]), { moves: [], marks: [], size: { w: 0, h: 0 } });
  assert.ok(spiral(items).moves.every((m) => m.x >= 0 && m.y >= 0));
  assert.deepEqual(free(items), { moves: [], marks: [], size: { w: 0, h: 0 } });
});

test('every format in the catalogue places every item it is given, or none', () => {
  const items = [item('a', { stage: 'x', level: '1', axis: 'p' }), item('b', { stage: 'y', level: '2', axis: 'q' })];
  for (const [name, format] of Object.entries(FORMATS)) {
    const { moves, marks, size } = format.place(items, {});
    assert.ok(moves.length === items.length || name === 'free', name);
    assert.ok(Array.isArray(marks) && size.w >= 0 && size.h >= 0, name);
  }
});
