// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { align, branches, distribute, translate } from '../../ui/graph/arrange.js';

test('arrange the real boxes; only parent paths grow branches', () => {
  const boxes = new Map([10, 20, 30].map((width, i) => [i, { x: i * 100, y: 0, width, height: 30 }]));
  assert.deepEqual(align(boxes, 'right').get(0), { x: 220, y: 0 });
  assert.deepEqual(distribute(boxes, 'horizontal').get(1), { x: 95, y: 0 });
  assert.equal(distribute(boxes, 'outside').size, 0);
  assert.deepEqual(translate(boxes, -1, 5).get(1), { x: 99, y: 5 });
  const edges = [{ kind: 'parent', from: 1, to: 2 }, { kind: 'related', from: 1, to: 0 }];
  assert.deepEqual([...branches([1], edges)], [1, 2]);
});
