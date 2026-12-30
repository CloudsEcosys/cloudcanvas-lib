// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { createScopePicker, itemIdOf } from '../../ui/index.js';
import { assertSame, key, mount, pointer } from '../helpers/ui.js';

const choice = { id: 'medium', label: 'Paper', count: 0, description: 'Recycled' };
const other = { id: 'ink', label: 'Ink', count: 6 };
const first = { id: 'left " 1', label: 'Glass' };
const second = { id: 'right ] 1', label: 'Glass' };
const tree = [{ id: 'l', label: 'Coast', children: [first] }, { id: 'r', label: 'Studio', children: [second] }];
const groups = [{ id: 'medium', label: 'Medium', items: [choice, other] }];
const model = { tree, groups, recents: [first, second, choice, other] };

function setup(t, data = model) {
  const host = mount(t);
  const events = [];
  const record = (type) => (...args) => events.push([type, ...args]);
  const picker = createScopePicker(host, { onPick: record('pick'), onGroup: record('group'), onSort: record('sort'),
    onRemove: record('remove'), onQuery: record('query'), onClear: record('clear') });
  t.after(() => picker.destroy());
  picker.update(data);
  const trigger = host.querySelector('button');
  trigger.click();
  const panel = document.getElementById(trigger.getAttribute('aria-controls'));
  const field = panel.querySelector('input');
  const active = () => document.getElementById(field.getAttribute('aria-activedescendant'));
  const type = (text) => {
    field.value = text;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const visible = (role) => [...panel.querySelectorAll(`[role="${role}"]`)].filter((node) => !node.closest('[hidden]'));
  return { host, picker, events, trigger, panel, field, type, visible, active };
}

test('scope: opens to at most three recents over the hierarchy; arrow keys browse and disclose in place', (t) => {
  const { panel, visible, field, events, picker } = setup(t);
  assertSame(document.activeElement, field);
  assert.deepEqual(visible('option').map(itemIdOf), [first.id, second.id, choice.id]);
  assert.deepEqual(visible('treeitem').map(itemIdOf), ['l', first.id, 'r', second.id]);
  assert.ok(panel.textContent.indexOf('Recent') < panel.textContent.indexOf('Browse'));
  key(field, 'ArrowDown');
  assertSame(document.activeElement, visible('option')[0]);
  key(document.activeElement, 'Enter');
  const row = visible('treeitem')[0];
  row.focus();
  key(row, 'ArrowLeft');
  picker.update({ ...model, chips: [choice] });
  assert.deepEqual(visible('treeitem').map(itemIdOf), ['l', 'r', second.id]);
  key(row, 'ArrowRight');
  assert.deepEqual(visible('treeitem').map(itemIdOf), ['l', first.id, 'r', second.id]);
  key(row, 'ArrowRight');
  assertSame(document.activeElement, visible('treeitem')[1]);
  key(document.activeElement, 'Enter');
  picker.update({ ...model, trail: [tree[0], first] });
  assert.equal(visible('treeitem')[1].getAttribute('aria-selected'), 'true');
  visible('treeitem')[1].click();
  assert.deepEqual(events, [['pick', first.id], ['pick', first.id], ['pick', first.id]]);
  assert.equal(panel.isConnected, true);
});

test('scope: typing opens both matching paths, keeps occurrence ids distinct, and restores manual disclosure', (t) => {
  const { field, type, active, visible, events } = setup(t);
  for (const row of visible('treeitem').filter((node) => node.hasAttribute('aria-expanded'))) key(row, 'ArrowLeft');
  assert.deepEqual(visible('treeitem').map(itemIdOf), ['l', 'r']);
  type('glASs');
  assert.deepEqual(visible('option'), []);
  assert.deepEqual(visible('treeitem').map(itemIdOf), ['l', first.id, 'r', second.id]);
  assert.equal(itemIdOf(active()), first.id);
  assert.equal(field.getAttribute('aria-haspopup'), 'tree');
  key(field, 'ArrowDown');
  assert.equal(itemIdOf(active()), second.id, 'the ancestor is not a direct hit');
  key(field, 'ArrowUp');
  key(field, 'Enter', { isComposing: true });
  assert.deepEqual(events, []);
  type('studio glass');
  assert.deepEqual(visible('treeitem').map(itemIdOf), ['r', second.id]);
  key(field, 'Enter');
  assert.deepEqual(events, [['pick', second.id]]);
  assert.equal(field.value, '');
  assert.deepEqual(visible('treeitem').map(itemIdOf), ['l', 'r']);
  assertSame(document.activeElement, field);
});

test('scope: filter-only search never offers a content query', (t) => {
  const host = mount(t);
  const picker = createScopePicker(host, { onPick() {} });
  t.after(() => picker.destroy());
  picker.update(model);
  picker.open();
  const field = document.querySelector('[aria-label="Search filters"]');
  assert.equal(field.placeholder, 'Search filters');
  field.value = 'another';
  field.dispatchEvent(new Event('input'));
  assert.equal(document.querySelector('.cloudcanvas-ui-scope-apply').hidden, true);
});

test('scope: groups toggle independently; Enter selects a highlighted hit, not the text filter', (t) => {
  const { panel, picker, type, visible, events, field, active } = setup(t);
  const refine = panel.querySelector('.cloudcanvas-ui-scope-refine');
  refine.click();
  assert.equal(visible('treeitem').length, 0);
  const option = visible('option')[0];
  assert.match(option.textContent, /PaperRecycled0/);
  option.click();
  assert.equal(option.getAttribute('aria-selected'), 'false', 'a pick is only a request');
  picker.update({ ...model, chips: [choice] });
  assert.equal(option.getAttribute('aria-selected'), 'true');
  refine.click();
  type('medium');
  assert.equal(field.getAttribute('aria-haspopup'), 'listbox');
  assert.equal(visible('option').length, 2);
  type('recycled');
  assert.equal(itemIdOf(active()), choice.id);
  key(field, 'Enter');
  assert.equal(field.value, 'recycled');
  type('ink');
  key(field, 'Enter');
  assert.deepEqual(events, [['pick', choice.id], ['pick', choice.id], ['pick', other.id]]);
});

test('scope: apply text with or without matches; the query chip cannot collide with a host id', (t) => {
  const { picker, panel, host, type, events, field, active } = setup(t);
  type('Glass');
  panel.querySelector('.cloudcanvas-ui-scope-apply').click();
  picker.update({ ...model, query: 'Glass', chips: [{ id: 'query', label: 'Outdoor' }] });
  assert.equal(field.value, '');
  type('  <unused>  ');
  assertSame(active(), null);
  assert.equal(panel.querySelector('unused'), null);
  key(field, 'Enter');
  const remove = [...host.querySelectorAll('[data-ui-remove]')];
  remove[0].click();
  remove[1].click();
  host.querySelector('[aria-label="Clear all filters"]').click();
  assert.deepEqual(events, [['query', 'Glass'], ['query', '<unused>'], ['remove', 'query'], ['query', ''], ['clear']]);
});

test('scope: grouping and sorting are independent controlled choices, each with a null reset', (t) => {
  const { panel, events } = setup(t, { ...model, groupOptions: [choice, other], sortOptions: [choice, other], groupBy: choice.id });
  const [group, sort] = panel.querySelectorAll('select');
  function ask(control, value) {
    control.value = value;
    control.dispatchEvent(new Event('change', { bubbles: true }));
  }
  ask(group, '');
  ask(sort, other.id);
  ask(sort, '');
  assert.equal(group.value, choice.id);
  assert.equal(sort.value, '');
  assert.deepEqual(events, [['group', null], ['sort', other.id], ['sort', null]]);
});

test('scope: Escape, outside press, reopening and teardown restore focus and forget the draft', (t) => {
  const { host, picker, trigger, panel, field, type, events } = setup(t, {});
  assert.match(panel.textContent, /No filters available/);
  type('text');
  key(field, 'Escape');
  assertSame(document.activeElement, trigger);
  assert.equal(panel.isConnected, false);
  picker.open();
  assert.equal(field.value, '');
  pointer(document.body, 'pointerdown');
  assert.equal(trigger.getAttribute('aria-expanded'), 'false');
  picker.open();
  picker.close();
  picker.open();
  picker.destroy();
  picker.open();
  trigger.click();
  key(field, 'Enter');
  assert.equal(host.children.length, 0);
  assert.equal(panel.isConnected, false);
  assert.deepEqual(events, []);
});

test('scope: invalid ids, loops and blank labels are refused before the current model is disturbed', (t) => {
  const { picker, visible } = setup(t);
  const before = visible('treeitem').map(itemIdOf);
  const loop = { id: 'cycle', label: 'Cycle' };
  loop.children = [loop];
  assert.throws(() => picker.update({ tree: [loop] }), /Duplicate/);
  assert.throws(() => picker.update({ groups, tree: [choice] }), /duplicate/);
  assert.throws(() => picker.update({ chips: [choice, choice] }), /duplicate/);
  assert.throws(() => picker.update({ trail: [{ id: 'blank', label: '' }] }), /label/);
  assert.deepEqual(visible('treeitem').map(itemIdOf), before);
});
