/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Sticky scroll: stuck at the bottom while content grows, let go only by the reader scrolling up, the jump
 * button for the way back, and a clean destroy. The test DOM has no layout, so each viewport says its own
 * scroll geometry; growth under a real ResizeObserver is proven in Chromium (`tests/browser/ui-math.test.js`).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { STICKY_SCROLL_LABELS, createStickyScroll } from '../../ui/index.js';
import { assertSame, mount } from '../helpers/ui.js';

/** Give `viewport` a scroll geometry: `height` of content in a `client` window, `scrollTop` held to its range. */
function geometry(viewport, { height, client = 100 }) {
  const box = { height, top: 0 };
  Object.defineProperty(viewport, 'scrollHeight', { configurable: true, get: () => box.height });
  Object.defineProperty(viewport, 'clientHeight', { configurable: true, get: () => client });
  const top = { get: () => box.top, set: (value) => { box.top = Math.max(0, Math.min(value, box.height - client)); } };
  Object.defineProperty(viewport, 'scrollTop', { configurable: true, ...top });
  return box;
}

/** The reader scrolls the viewport to `top`. */
function scrollTo(viewport, top) {
  viewport.scrollTop = top;
  viewport.dispatchEvent(new Event('scroll'));
}

/** A mounted control over a viewport of 100px showing `height` px of content, with its stick changes recorded. */
function setup(t, height = 1000, options = {}) {
  const host = mount(t);
  const changes = [];
  const scroll = createStickyScroll(host, { onStickChange: (stuck) => changes.push(stuck), ...options });
  const viewport = host.querySelector('.cloudcanvas-ui-sticky-scroll-viewport');
  const jump = host.querySelector('.cloudcanvas-ui-sticky-scroll-jump');
  const box = geometry(viewport, { height });
  return { host, scroll, viewport, jump, box, changes };
}

test('sticky scroll: stuck at the start with the jump button hidden; content in a viewport that is a tab stop', (t) => {
  const { host, scroll, viewport, jump } = setup(t);
  assertSame(host.firstElementChild, scroll.root);
  assertSame(scroll.content.parentElement, viewport);
  assert.equal(viewport.getAttribute('tabindex'), '0');
  assert.equal(scroll.isAtBottom(), true);
  assert.equal(jump.hidden, true);
  assert.equal(jump.type, 'button');
  assert.equal(jump.textContent, STICKY_SCROLL_LABELS.jump);
});

test('sticky scroll: the reader scrolling up past the threshold lets go and shows the jump button; back at the bottom it holds', (t) => {
  const { scroll, viewport, jump, changes } = setup(t);
  scroll.stickToBottom();
  assert.equal(viewport.scrollTop, 900);
  scrollTo(viewport, 870);
  assert.equal(scroll.isAtBottom(), true, 'within 48px is still the bottom');
  scrollTo(viewport, 600);
  assert.deepEqual([scroll.isAtBottom(), jump.hidden], [false, false]);
  scrollTo(viewport, 700);
  assert.equal(scroll.isAtBottom(), false, 'scrolling down short of the bottom holds nothing');
  scrollTo(viewport, 900);
  assert.deepEqual([scroll.isAtBottom(), jump.hidden], [true, true]);
  assert.deepEqual(changes, [false, true]);
});

test('sticky scroll: growth follows while stuck, and a scroll event landing after growth does not let go', (t) => {
  const { scroll, viewport, box, changes } = setup(t);
  scroll.stickToBottom();
  box.height = 1500;
  viewport.dispatchEvent(new Event('scroll'));
  assert.equal(scroll.isAtBottom(), true, 'its own move to the bottom, seen after more content came, is not the reader');
  scroll.notifyGrowth();
  assert.equal(viewport.scrollTop, 1400);
  scrollTo(viewport, 200);
  box.height = 2000;
  scroll.notifyGrowth();
  assert.equal(viewport.scrollTop, 200, 'the reader who scrolled up is left where they read');
  assert.deepEqual(changes, [false]);
});

test('sticky scroll: the jump button goes back; showJumpButton, autoStick and jumpLabel through update', (t) => {
  const { scroll, viewport, jump, box } = setup(t);
  scroll.stickToBottom();
  scrollTo(viewport, 100);
  jump.click();
  assert.equal(viewport.scrollTop, 900);
  assert.equal(scroll.isAtBottom(), true);
  scroll.update({ showJumpButton: false });
  scrollTo(viewport, 100);
  assert.equal(jump.hidden, true, 'kept hidden while away');
  scroll.update({ showJumpButton: true, autoStick: false, jumpLabel: 'Latest' });
  assert.deepEqual([jump.hidden, jump.textContent], [false, 'Latest']);
  scrollTo(viewport, 900);
  box.height = 1400;
  scroll.notifyGrowth();
  assert.equal(viewport.scrollTop, 900, 'growth runs on without following');
  assert.deepEqual([scroll.isAtBottom(), jump.hidden], [false, false]);
});

test('sticky scroll: destroy removes it and stops listening; safe to repeat, and calls after it do nothing', (t) => {
  const { host, scroll, viewport, changes } = setup(t);
  scroll.stickToBottom();
  scroll.destroy();
  scroll.destroy();
  assert.equal(host.children.length, 0);
  scrollTo(viewport, 0);
  scroll.notifyGrowth();
  scroll.stickToBottom();
  scroll.update({ jumpLabel: 'x' });
  assert.deepEqual(changes, []);
});
