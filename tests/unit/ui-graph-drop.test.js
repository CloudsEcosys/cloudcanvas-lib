// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { reorder } from '../../ui/graph/drop.js';

test('private order preserves unequal branch heights, parent offsets and surrounding space', () => {
  const band = (id, top, bottom, y = top) => ({ id, top, bottom, box: { x: 12, y } });
  const rows = [band('a', 0, 90, 25), band('b', 110, 150), band('c', 170, 210)];
  assert.deepEqual(Object.fromEntries(reorder(rows, 'a', 2)), { b: { x: 12, y: 0 }, a: { x: 12, y: 85 } });
  assert.deepEqual(reorder(rows, 'c', 0).get('a'), { x: 12, y: 85 });
  assert.equal(reorder(rows, 'b', 1), null);
  assert.equal(reorder(rows, 'b', 2), null);
  assert.equal(reorder(rows, 'c', -1), null);
  assert.equal(reorder(rows, 'gone', 0), null);
});
