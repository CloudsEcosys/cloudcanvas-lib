// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutHistory } from '../../ui/graph/history.js';

test('undo survives host echoes, not external changes or replacement; ids are data', () => {
  const history = layoutHistory(), p = { x: 1, y: 2 };
  history.adopt('tree', {});
  const next = history.edit([['__proto__', p]]);
  assert.equal(Object.hasOwn(next, '__proto__'), true);
  assert.equal(history.edit([['bad', { x: Infinity, y: 1 }]]), null);
  history.adopt('tree', next);
  assert.deepEqual(history.step('undo'), {});
  assert.deepEqual(history.step('redo'), next);
  history.adopt('tree', { different: p });
  assert.equal(history.can('undo'), false);
  assert.deepEqual(history.adopt('tree', undefined, true), {});
});
