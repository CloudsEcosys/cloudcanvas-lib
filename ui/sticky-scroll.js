/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Sticky scroll: a scrolling region that follows its content down as it grows
 * (a transcript, a log) until the reader scrolls up to read, and offers the way
 * back to the bottom while they are away.
 *
 *   const scroll = createStickyScroll(host, { onStickChange: (stuck) => ... });
 *   scroll.content.append(message);
 *   scroll.notifyGrowth();
 *
 * STUCK is at the bottom, give or take `thresholdPx` (48). Growth keeps a stuck
 * region at the bottom; the reader scrolling up, away from it, lets go, and
 * scrolling back down to it holds again. Only a scroll up lets go: the region's
 * own move to the bottom, or content that grew before that move's scroll event
 * arrived, never does. Growth is watched by a ResizeObserver on `content` where
 * there is one; `notifyGrowth()` says the same by hand.
 *
 * THE JUMP BUTTON shows while the region is not stuck and takes it back to the
 * bottom. `update({ showJumpButton: false })` keeps it hidden, `update({
 * autoStick: false })` lets growth run on without following, and
 * `update({ jumpLabel })` names it (`STICKY_SCROLL_LABELS.jump` by default).
 *
 * The viewport is a tab stop, so the region scrolls from the keyboard as well
 * as by wheel and touch. `root` and `content` are the host's to dress.
 */
import { button, createLife, documentOf, el, writeText } from './dom.js';
import { injectUiStyles } from './styles.js';

const CLASS = 'cloudcanvas-ui-sticky-scroll';
const DEFAULT_THRESHOLD = 48;

/** The words the control shows unless a model gives others. */
export const STICKY_SCROLL_LABELS = /* @__PURE__ */ Object.freeze({ jump: 'Jump to bottom' });

function atBottom(viewport, threshold) {
  return viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight <= threshold;
}

/** Follow the bottom while stuck, let go when the reader scrolls up, and watch `content` grow. */
function follow(life, nodes, state, options) {
  const { viewport, jump } = nodes;
  const threshold = options.thresholdPx ?? DEFAULT_THRESHOLD;
  const sync = () => { jump.hidden = !state.showJump || state.stuck; };
  const setStuck = (stuck) => {
    if (state.stuck !== stuck) {
      state.stuck = stuck;
      options.onStickChange?.(stuck);
    }
    sync();
  };
  const stickToBottom = () => {
    viewport.scrollTop = viewport.scrollHeight;
    state.top = viewport.scrollTop;
    setStuck(true);
  };
  const notifyGrowth = () => {
    if (state.autoStick && state.stuck) stickToBottom();
    else setStuck(atBottom(viewport, threshold));
  };
  life.on(viewport, 'scroll', () => {
    const top = viewport.scrollTop;
    if (atBottom(viewport, threshold)) setStuck(true);
    else if (top < state.top) setStuck(false);
    state.top = top;
  }, { passive: true });
  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(() => notifyGrowth());
    observer.observe(nodes.content);
    life.add(() => observer.disconnect());
  }
  return { sync, stickToBottom, notifyGrowth };
}

/**
 * @param {HTMLElement} host
 * @param {{onStickChange?: (stuck: boolean) => void, thresholdPx?: number}} [options]
 * @returns {{root: HTMLElement, content: HTMLElement, isAtBottom(): boolean, stickToBottom(): void,
 *   notifyGrowth(): void, update(model: {autoStick?: boolean, showJumpButton?: boolean, jumpLabel?: string}): void,
 *   destroy(): void}}
 */
export function createStickyScroll(host, options = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, 'div', { className: CLASS });
  const viewport = el(doc, 'div', { className: `${CLASS}-viewport`, attrs: { tabindex: '0' } });
  const content = el(doc, 'div', { className: `${CLASS}-content` });
  const jump = button(doc, { label: STICKY_SCROLL_LABELS.jump, className: `${CLASS}-jump` });
  jump.hidden = true;
  viewport.append(content);
  root.append(viewport, jump);
  host.append(root);
  const state = { stuck: true, autoStick: true, showJump: true, top: 0 };
  const actions = follow(life, { viewport, content, jump }, state, options);
  life.on(jump, 'click', () => actions.stickToBottom());
  return {
    root,
    content,
    isAtBottom: () => state.stuck,
    stickToBottom() { if (!life.dead) actions.stickToBottom(); },
    notifyGrowth() { if (!life.dead) actions.notifyGrowth(); },
    update(model = {}) {
      if (life.dead) return;
      if (model.autoStick !== undefined) state.autoStick = Boolean(model.autoStick);
      if (model.showJumpButton !== undefined) state.showJump = Boolean(model.showJumpButton);
      if (model.jumpLabel) writeText(jump.firstChild, model.jumpLabel);
      actions.sync();
    },
    destroy() {
      if (life.destroy()) root.remove();
    }
  };
}
