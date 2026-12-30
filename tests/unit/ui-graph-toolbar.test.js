// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAP, graphOf } from './ui-graph-fixture.js';

test('toolbar reports only currently available actions on the correct topic', t => {
  const model = { ...MAP, layout: 'organic', selectedId: 'copy', actions: [{ id: 'details', label: 'Details' }] };
  const calls = [];
  const { host, control, node } = graphOf(t, model, { onAction: (id, action) => calls.push([id, action]) });
  const action = host.querySelector('[data-command=details]');
  action.click();
  control.update({ ...model, actions: [{ ...model.actions[0], disabled: true }] });
  action.click();
  node('art').click();
  assert.ok(!host.querySelector('[data-command=details]'));
  assert.deepEqual(calls, [['copy', 'details']]);
});
