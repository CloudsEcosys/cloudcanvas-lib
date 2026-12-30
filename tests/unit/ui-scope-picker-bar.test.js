// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { createScopePicker, itemIdOf } from '../../ui/index.js';
import { assertSame, mount } from '../helpers/ui.js';

const trail = ['Library', 'Art', 'Paint', 'Acrylic', 'Landscapes', 'Lakes', 'Autumn']
  .map((label, index) => ({ id: String(index), label }));

function bar(t) {
  const host = mount(t);
  const events = [];
  const picker = createScopePicker(host, {
    onPick: (id) => events.push(['pick', id]), onRemove: (id) => events.push(['remove', id]), onClear: () => events.push(['clear'])
  });
  t.after(() => picker.destroy());
  const steps = () => [...host.querySelectorAll('nav button')];
  const words = () => steps().map((node) => node.textContent);
  return { host, picker, events, steps, words };
}

test('scope bar: two labels, three individually named steps; walk back a pair and forward again with focus', (t) => {
  const { picker, steps, words, events } = bar(t);
  picker.update({ trail: trail.slice(0, 2) });
  assert.deepEqual(words(), ['Library', 'Art']);
  picker.update({ trail: trail.slice(0, 5) });
  assert.deepEqual(words(), ['..', '..', '..', 'Acrylic', 'Landscapes']);
  const compressed = steps().slice(0, 3);
  assert.deepEqual(compressed.map(itemIdOf), ['0', '1', '2']);
  for (const [i, button] of compressed.entries()) {
    assert.ok(button.title.includes(trail[i].label));
    assert.equal(button.getAttribute('aria-label'), button.title);
  }
  compressed[2].click();
  assert.deepEqual(words(), ['..', 'Art', 'Paint', '›']);
  assertSame(document.activeElement, steps()[2]);
  assert.deepEqual(events, []);
  steps()[2].click();
  assert.deepEqual(events, [['pick', '2']]);
  steps().at(-1).click();
  assert.equal(steps().at(-1).getAttribute('aria-current'), 'location');
  picker.update({ trail });
  assert.deepEqual(words(), ['..', '..', '..', 'Lakes', 'Autumn']);
  steps()[0].click();
  assert.deepEqual(words(), ['..', 'Art', 'Paint', '›']);
  steps()[0].click();
  assert.deepEqual(words(), ['Library', '›']);
  assert.match(steps()[1].title, /Art \/ Paint/);
});

test('scope bar: chip compression is separate from navigation; removing the last one returns focus', (t) => {
  const { host, picker, events, words } = bar(t);
  picker.update({ chips: trail.slice(0, 4), trail: trail.slice(4) });
  const more = host.querySelector('.cloudcanvas-ui-scope-more');
  const labels = () => [...host.querySelectorAll('.cloudcanvas-ui-chips-label')].map((node) => node.textContent);
  assert.equal(more.textContent, '+2');
  assert.deepEqual(labels(), ['Paint', 'Acrylic']);
  more.click();
  assert.equal(more.getAttribute('aria-expanded'), 'true');
  assert.deepEqual(labels(), ['Library', 'Art', 'Paint', 'Acrylic']);
  assert.deepEqual(words(), ['..', 'Lakes', 'Autumn']);
  const remove = host.querySelector('[aria-label="Remove Library"]');
  remove.focus();
  remove.click();
  picker.update({ trail: trail.slice(4) });
  assertSame(document.activeElement, host.querySelector('button'));
  host.querySelector('[aria-label="Clear all filters"]').click();
  assert.deepEqual(events, [['remove', '0'], ['clear']]);
});
