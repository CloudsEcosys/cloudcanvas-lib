// The formats are pure: given items and options they say where everything goes, and a drop can be read back from the marks.
import assert from 'node:assert/strict';
import test from 'node:test';
import { FORMATS, board, chain, dropOf, grid } from '../../diagrams/formats.js';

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

test('every format in the catalogue places every item it is given, or none', () => {
  const items = [item('a', { stage: 'x', level: '1', axis: 'p' }), item('b', { stage: 'y', level: '2', axis: 'q' })];
  for (const [name, format] of Object.entries(FORMATS)) {
    const { moves, marks, size } = format.place(items, {});
    assert.ok(moves.length === items.length || name === 'free', name);
    assert.ok(Array.isArray(marks) && size.w >= 0 && size.h >= 0, name);
  }
});
