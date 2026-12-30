// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { mindLayout, mindTones } from '../../ui/graph/geometry.js';
import { mindLayout as diagramLayout } from '../../diagrams/kinds/mindmap.js';

test('both drawings share a stack-safe band layout, even with 10,000 levels', () => {
  assert.equal(mindLayout, diagramLayout);
  const tree = new Map(), sizes = new Map();
  for (let id = 0; id < 10000; id++) {
    tree.set(id, id < 9999 ? [id + 1] : []);
    sizes.set(id, { w: 146, h: 60 });
  }
  const at = mindLayout(0, [1], tree, sizes);
  assert.equal(at.get(9999).depth, 9999);
  assert.equal(at.get(9999).y, at.get(0).y);
  assert.equal(mindTones([1], tree).get(9999), 0);
  assert.throws(() => mindLayout(0, [1], tree, new Map()), TypeError);
});
