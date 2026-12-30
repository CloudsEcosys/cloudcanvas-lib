// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { key } from '../helpers/ui.js';
import { MAP, graphOf } from './ui-graph-fixture.js';

test('keys request permitted records only; Tab and arrangement stay separate', t => {
  const calls = [], model = { ...MAP, layout: 'tree', selectedId: 'copy' };
  const { node, control, log } = graphOf(t, model, { onCreate: (...args) => calls.push(args) });
  const item = node('copy');
  key(item, 'Enter', { shiftKey: true });
  key(item, 'Insert');
  assert.equal(key(item, 'Tab').defaultPrevented, false);
  assert.deepEqual(calls, [['copy', 'sibling'], ['copy', 'child']]);
  key(item, 'ArrowDown', { altKey: true });
  assert.equal(control.can('undo'), true);
  control.update({ ...model, capabilities: { create: false, delete: false, connect: false } });
  key(item, 'Delete');
  assert.equal(control.command('child'), false);
  assert.equal(control.command('connect'), false);
  assert.deepEqual(log, []);
  control.update({ ...MAP, layout: 'tree', selectedIds: ['draft', 'art'] });
  assert.equal(control.can('align'), true);
  control.update({ ...MAP, layout: 'tree', selectedIds: [] });
  assert.equal(control.can('clear'), false);
  control.update({ ...model, sessionKey: 'another' });
  assert.equal(control.can('undo'), false);
});
