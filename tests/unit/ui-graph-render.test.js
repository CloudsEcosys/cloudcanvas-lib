// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { graphOf } from './ui-graph-fixture.js';

test('multiple roots have an inert centre; one shared item keeps both parents, style and dependency direction', t => {
  const nodes = [{ id: 'a' }, { id: 'b' }, { id: 'x', priority: 'P1', status: 'Open', icon: '★', capabilities: { connect: false } }];
  const edges = [{ from: 'a', to: 'x', kind: 'parent' }, { from: 'b', to: 'x', kind: 'parent' },
    { from: 'b', to: 'a', kind: 'depends-on' }];
  const { host, node, control } = graphOf(t, { nodes, edges, layout: 'organic', centerLabel: 'Studio' });
  const center = host.querySelector('.cloudcanvas-ui-graph-center');
  assert.equal(center.textContent, 'Studio');
  assert.ok(!center.hasAttribute('data-ui-id'));
  assert.equal(host.querySelectorAll('[role="treeitem"]').length, 3);
  assert.equal(host.querySelectorAll('[data-kind=parent]').length, 2);
  assert.ok(host.querySelector('.is-tapered').getAttribute('d').endsWith('Z'));
  assert.ok(host.querySelector('.is-cross'));
  assert.ok(host.querySelector('[data-kind=depends-on]').hasAttribute('marker-end'));
  assert.match(node('x').getAttribute('aria-label'), /P1; Open; also under b/);
  assert.equal(node('x').querySelector('[data-icon]').getAttribute('data-icon'), '★');
  assert.ok(node('x').querySelector('.cloudcanvas-ui-graph-handle').hidden);
  control.update({ nodes: nodes.slice(0, 1), edges });
  assert.ok(!host.querySelector('.cloudcanvas-ui-graph-center'));
  assert.ok(!node('x'));
  assert.ok(!node('a').hasAttribute('data-shape'));
});
