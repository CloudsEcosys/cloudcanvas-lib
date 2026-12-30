// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { key } from '../helpers/ui.js';
import { MAP, graphOf } from './ui-graph-fixture.js';

test('escape and revocation abandon the old field; Enter followed by blur sends just once', t => {
  const calls = [], model = { ...MAP, layout: 'organic', selectedId: 'copy' };
  const { node, control } = graphOf(t, model, { onRename: (...args) => calls.push(args) });
  const edit = () => { key(node('copy'), 'F2'); document.activeElement.value = '  New  '; return document.activeElement; };
  key(edit(), 'Escape');
  const stale = edit();
  control.update({ ...model, capabilities: { rename: false } });
  stale.blur();
  control.update(model);
  const current = edit();
  key(current, 'Enter');
  current.blur();
  assert.deepEqual(calls, [['copy', 'New']]);
});
