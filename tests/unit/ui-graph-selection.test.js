// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { enclosed } from '../../ui/graph/selection.js';

test('box and lasso hit centres, not grazed edges; a line encloses nothing', () => {
  const boxes = new Map([['a', { x: 2, y: 3, width: 8, height: 8 }], ['b', { x: 9, y: 9, width: 8, height: 8 }]]);
  const corners = [{ x: 14, y: 14 }, { x: 6, y: 7 }];
  assert.deepEqual(enclosed(boxes, corners), ['a', 'b']);
  assert.deepEqual(enclosed(boxes, corners, true), []);
  assert.deepEqual(enclosed(boxes, [{ x: 0, y: 0 }, { x: 20, y: 0 }, { x: 0, y: 20 }], true), ['a']);
});
