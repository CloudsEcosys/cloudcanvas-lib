// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAP, graphOf } from './ui-graph-fixture.js';

test('switching presentation clears stale selections, styles, searches and editor controls', t => {
  const model = { ...MAP, sessionKey: 'a', layout: 'organic', query: 'draft',
    nodeStyles: { draft: { emphasis: true, shape: 'box', id: 'bad' } } };
  const { host, control, node } = graphOf(t, model);
  assert.ok(node('draft').hasAttribute('data-emphasis'));
  assert.ok(node('draft').classList.contains('is-match'));
  node('draft').click();
  control.update({ ...MAP, sessionKey: 'b', layout: 'tree', externalSearch: true });
  assert.equal(host.querySelector('[aria-current], [data-emphasis], .is-match'), null);
  assert.equal(host.querySelector('input').hidden, true);
  control.update(MAP);
  assert.equal(host.querySelector('[data-layout], [aria-multiselectable], [role=toolbar]'), null);
  assert.equal(host.querySelector('input').hidden, false);
  assert.throws(() => control.update({ ...MAP, layout: 'invalid' }), TypeError);
});
