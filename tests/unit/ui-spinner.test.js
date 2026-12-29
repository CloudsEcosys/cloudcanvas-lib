/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Spinner: a live region named by words a reader hears and the eye does not
 * see, a ring hidden from assistive technology at the size it is given, and a
 * clean destroy.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { SR_ONLY_CLASS, createSpinner } from '../../ui/index.js';
import { assertSame, mount } from '../helpers/ui.js';

const parts = (host) => ({
  root: host.querySelector('.cloudcanvas-ui-spinner'),
  ring: host.querySelector('.cloudcanvas-ui-spinner-ring'),
  label: host.querySelector(`.${SR_ONLY_CLASS}`)
});

test('spinner: a status region read as "Loading" until told otherwise, its ring hidden from the reader', (t) => {
  const host = mount(t);
  createSpinner(host);
  const { root, ring, label } = parts(host);
  assert.equal(root.getAttribute('role'), 'status');
  assert.equal(label.textContent, 'Loading');
  assert.equal(ring.namespaceURI, 'http://www.w3.org/2000/svg');
  assert.equal(ring.getAttribute('aria-hidden'), 'true');
  assert.deepEqual([ring.getAttribute('width'), ring.getAttribute('height')], ['16', '16']);
  assert.equal(root.textContent, 'Loading', 'the ring says nothing');
});

test('spinner: label, size and hidden through update; no words or no size falls back', (t) => {
  const host = mount(t);
  const spinner = createSpinner(host);
  const { root, ring, label } = parts(host);
  spinner.update({ label: 'Answering', size: 14 });
  assert.equal(label.textContent, 'Answering');
  assert.deepEqual([ring.getAttribute('width'), ring.getAttribute('height')], ['14', '14']);
  assertSame(parts(host).ring, ring, 'the ring is resized, not rebuilt');
  spinner.update({ label: '  ', size: -3 });
  assert.equal(label.textContent, 'Loading', 'a status with no name says nothing');
  assert.equal(ring.getAttribute('width'), '16');
  spinner.update({ size: '20', hidden: true });
  assert.equal(ring.getAttribute('width'), '20');
  assert.equal(root.hidden, true);
  spinner.update({});
  assert.equal(root.hidden, false);
});

test('spinner: destroy removes it; safe to repeat, and an update after it does nothing', (t) => {
  const host = mount(t);
  const spinner = createSpinner(host);
  spinner.destroy();
  spinner.destroy();
  assert.equal(host.children.length, 0);
  assert.doesNotThrow(() => spinner.update({ label: 'Late' }));
  assert.equal(host.children.length, 0);
});
