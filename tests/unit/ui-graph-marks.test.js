// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { searchPaths } from '../../ui/graph/marks.js';

test('a metadata result lights both actual parents, never a related edge', () => {
  const nodes = ['a', 'b', 'x', 'y'].map(id => ({ id, label: id, match: id === 'x' }));
  const edges = ['a', 'b', 'y'].map(from => ({ from, to: 'x', kind: from === 'y' ? 'related' : 'parent' }));
  assert.deepEqual([...searchPaths(nodes, edges, 'tag', true).path], ['x', 'a', 'b']);
  assert.equal(searchPaths(nodes, edges, ' ', true), null);
  assert.equal(searchPaths(nodes, edges, 'tag', false).matches.size, 0);
});
